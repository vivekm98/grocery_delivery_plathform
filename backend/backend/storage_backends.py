import mimetypes
import urllib.error
import urllib.parse
import urllib.request

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


@deconstructible
class SupabaseStorage(Storage):
    """Django Storage backend backed by a public Supabase Storage bucket."""

    def __init__(self, supabase_url=None, service_key=None, bucket=None):
        self.supabase_url = (supabase_url or settings.SUPABASE_URL).rstrip("/")
        self.service_key = service_key or settings.SUPABASE_SERVICE_ROLE_KEY
        self.bucket = bucket or getattr(settings, "SUPABASE_BUCKET", "grocify-media")

    def _clean_name(self, name: str) -> str:
        return name.replace("\\", "/").lstrip("/")

    def _object_url(self, name: str) -> str:
        encoded = urllib.parse.quote(self._clean_name(name), safe="/")
        return f"{self.supabase_url}/storage/v1/object/{self.bucket}/{encoded}"

    def _public_url(self, name: str) -> str:
        encoded = urllib.parse.quote(self._clean_name(name), safe="/")
        return f"{self.supabase_url}/storage/v1/object/public/{self.bucket}/{encoded}"

    def _headers(self, content_type=None) -> dict:
        headers = {
            "Authorization": f"Bearer {self.service_key}",
            "apikey": self.service_key,
        }
        if content_type:
            headers["Content-Type"] = content_type
        return headers

    def get_available_name(self, name, max_length=None):
        return self._clean_name(name)

    def _open(self, name, mode="rb"):
        req = urllib.request.Request(self._public_url(name), method="GET")
        with urllib.request.urlopen(req, timeout=15) as resp:
            return ContentFile(resp.read())

    def _save(self, name, content):
        clean_name = self._clean_name(name)
        if hasattr(content, "seek"):
            content.seek(0)
        data = content.read()
        content_type = getattr(content, "content_type", None) or (
            mimetypes.guess_type(clean_name)[0] or "application/octet-stream"
        )
        headers = self._headers(content_type=content_type)
        headers["x-upsert"] = "true"
        req = urllib.request.Request(
            self._object_url(clean_name),
            data=data,
            headers=headers,
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            resp.read()
        return clean_name

    def exists(self, name):
        if not name:
            return False
        req = urllib.request.Request(self._public_url(name), method="HEAD")
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                return resp.status == 200
        except urllib.error.HTTPError:
            return False

    def delete(self, name):
        if not name:
            return
        req = urllib.request.Request(
            self._object_url(name),
            headers=self._headers(),
            method="DELETE",
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                resp.read()
        except urllib.error.HTTPError:
            pass

    def url(self, name):
        return self._public_url(name)

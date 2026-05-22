import { useState } from "react";

interface UploadBoxProps {
  onUpload?: (data: any) => void;
}

export default function UploadBox({ onUpload }: UploadBoxProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const msg = await res.json().catch(() => null);
        throw new Error(msg?.message || `Upload failed (${res.status})`);
      }

      const data = await res.json();

      onUpload?.(data);

      // optional UX improvement: reset input after upload
      e.target.value = "";
    } catch (err) {
      console.error("Upload error:", err);
      setError("Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-7  ">
      <label className="block text-center font-medium text-blue-500  mt-6">
        Upload a file
      </label>

      <input
        type="file"
        onChange={handleUpload}
        className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      />

      {loading && (
        <p className="mt-2 text-sm text-blue-600 animate-pulse">
          Uploading...
        </p>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
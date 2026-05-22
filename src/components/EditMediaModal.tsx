import { useState } from "react";

interface Media {
  id: string;
  title?: string;
  type: string;
  url: string;
}

interface Props {
  media: Media;
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: (
    id: string,
    title: string,
    url?: string,
    type?: string
  ) => void;
}

export default function EditMediaModal({
  media,
  isOpen,
  onClose,
  onUpdated,
}: Props) {

  const [title, setTitle] = useState(
    media.title || ""
  );

  const [file, setFile] = useState<File | null>(
    null
  );

  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {

    try {

      setLoading(true);

      const formData = new FormData();

      formData.append("id", media.id);
      formData.append("title", title);

      // OPTIONAL FILE
      if (file) {
        formData.append("file", file);
      }

      const res = await fetch(
        "/api/media/replace",
        {
          method: "PUT",
          body: formData,
        }
      );

      if (!res.ok) {
        throw new Error("Update failed");
      }

      const updated = await res.json();

      onUpdated?.(
        updated.id,
        updated.title,
        updated.url,
        updated.type
      );

      onClose();

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

      <div className="bg-white p-6 rounded-lg w-full max-w-md">

        <h2 className="text-lg font-semibold mb-4">
          Edit Media
        </h2>

        {/* CURRENT PREVIEW */}
        <div className="mb-4">

          {media.type === "video" ? (
            <video
              src={media.url}
              controls
              className="w-full h-48 object-cover rounded"
            />
          ) : (
            <img
              src={media.url}
              alt={media.title}
              className="w-full h-48 object-cover rounded"
            />
          )}

        </div>

        {/* TITLE */}
        <div className="mb-4">

          <label className="block text-sm mb-1">
            Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) =>
              setTitle(e.target.value)
            }
            className="w-full border rounded p-2"
          />

        </div>

        {/* REPLACE FILE */}
        <div className="mb-4">

          <label className="block text-sm mb-1">
            Replace File
          </label>

          <input
            type="file"
            onChange={(e) =>
              setFile(
                e.target.files?.[0] || null
              )
            }
          />

        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-2">

          <button
            onClick={onClose}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-black text-white rounded"
          >
            {loading ? "Saving..." : "Save"}
          </button>

        </div>

      </div>

    </div>
  );
}
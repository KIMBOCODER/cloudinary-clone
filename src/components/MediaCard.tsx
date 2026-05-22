import { useState } from "react";

import DeleteMediaButton from "./DeleteMediaButton";
import EditMediaModal from "./EditMediaModal";

interface Media {
  id: string;
  title?: string;
  type: string;
  url: string;
}

interface Props {
  media: Media;

  onDelete?: (id: string) => void;

  onUpdate?: (
    id: string,
    title: string,
    url?: string,
    type?: string
  ) => void;
}

export default function MediaCard({
  media,
  onDelete,
  onUpdate,
}: Props) {

  const [open, setOpen] = useState(false);

  return (
    <div className="border rounded-lg overflow-hidden shadow-sm bg-white">

      {/* MEDIA */}
      {media.type === "video" ? (
        <video
          src={media.url}
          controls
          className="w-full h-40 object-cover"
        />
      ) : (
        <img
          src={media.url}
          alt={media.title}
          className="w-full h-40 object-cover"
        />
      )}

      {/* CONTENT */}
      <div className="p-3">

        <p className="text-sm font-medium truncate">
          {media.title || "Untitled"}
        </p>

        <div className="flex items-center gap-3 mt-3">

          {/* EDIT */}
          <button
            onClick={() => setOpen(true)}
            className="text-xs text-blue-600 hover:underline"
          >
            Edit
          </button>

          {/* DELETE */}
          <DeleteMediaButton
            id={media.id}
            onDeleted={() =>
              onDelete?.(media.id)
            }
          />

        </div>

      </div>

      {/* MODAL */}
      {open && (
        <EditMediaModal
          media={media}
          isOpen={open}
          onClose={() => setOpen(false)}
          onUpdated={(
            id,
            title,
            url,
            type
          ) => {

            onUpdate?.(
              id,
              title,
              url,
              type
            );

            setOpen(false);
          }}
        />
      )}

    </div>
  );
}
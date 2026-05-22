import { useEffect, useState } from "react";
import MediaGrid from "@/components/MediaGrid";
import UploadBox from "@/components/UploadBox";

interface Media {
  id: string;
  title?: string;
  type: string;
  url: string;
  createdAt?: string;
}

export default function UserDashboard() {
  const [media, setMedia] = useState<Media[]>([]);

  // FETCH MEDIA
  const fetchMedia = async () => {
    try {
      const res = await fetch("/api/media");
      const data = await res.json();

      setMedia(data);
    } catch (error) {
      console.error("Fetch media error:", error);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  // AFTER UPLOAD
  const handleUpload = () => {
    fetchMedia();
  };

  // OPTIMISTIC DELETE
  const handleDelete = async (id: string) => {
    
    // remove instantly from UI
    setMedia((prev) =>
      prev.filter((item) => item.id !== id)
    );

    try {
      const res = await fetch("/api/media/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        throw new Error("Delete failed");
      }

    } catch (error) {
      console.error(error);

      // rollback if delete fails
      fetchMedia();
    }
  };

  // OPTIMISTIC EDIT
  const handleUpdate = async (
    id: string,
    title: string,
    url?: string,
    type?: string
  ) => {

    // instant UI update
    setMedia((prev) =>
      prev.map((item) =>
        item.id === id
          ? { 
            ...item, 
            title,
          url: url || item.url,
        type: type || item.type,
       }
          : item
      )
    );

    try {
      const res = await fetch("/api/media/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          title,
        }),
      });

      if (!res.ok) {
        throw new Error("Update failed");
      }

    } catch (error) {
      console.error(error);

      // rollback if failed
      fetchMedia();
    }
  };

  return (
    <div className="p-6">

      <UploadBox onUpload={handleUpload} />

      <MediaGrid
        media={media}
        onDelete={handleDelete}
        onUpdate={handleUpdate}
      />

    </div>
  );
}
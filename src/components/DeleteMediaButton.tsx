"use client";

interface Props {
  id: string;
  onDeleted?: () => void;
}

export default function DeleteMediaButton({
  id,
  onDeleted,
}: Props) {

  const handleDelete = async () => {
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

      onDeleted?.();

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <button
      onClick={handleDelete}
      className="text-xs text-red-600"
    >
      Delete
    </button>
  );
}
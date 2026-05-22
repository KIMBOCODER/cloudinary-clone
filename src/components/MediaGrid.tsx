import MediaCard from "./MediaCard";

interface Media {
  id: string;
  title?: string;
  type: string;
  url: string;
  createdAt?: string;
}

interface Props {
  media: Media[];

  onDelete?: (id: string) => void;

  onUpdate?: (
    id: string,
    title: string,
    url?: string,
    type?: string
  ) => void;
}

export default function MediaGrid({
  media,
  onDelete,
  onUpdate,
}: Props) {

  if (!media?.length) {
    return (
      <div className="text-center py-10 text-gray-500">
        No media uploaded yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

      {media.map((item) => (
        <MediaCard
          key={item.id}
          media={item}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}

    </div>
  );
}
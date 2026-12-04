import { useState } from "react";
import { Avatar } from "./shared";

type Props = {
  name: string;
  uuid?: string;
  size?: number;
};

export default function MinecraftHead2D({
  name,
  uuid,
  size = 40,
}: Props) {
  const [failed, setFailed] = useState(false);
  const playerId = uuid || name;
  const imageUrl = `https://skinrender.dev/render/${encodeURIComponent(playerId)}/face?size=${size}`;

  if (failed) {
    return <Avatar name={name} size={size} />;
  }

  return (
    <img
      src={imageUrl}
      alt={`${name}'s Minecraft head`}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className="block shrink-0 rounded-lg object-cover"
    />
  );
}

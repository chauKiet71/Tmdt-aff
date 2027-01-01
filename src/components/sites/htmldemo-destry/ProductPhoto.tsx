import Image from "next/image";
import { photoSrc } from "./catalog";

export function ProductPhoto({ image, alt }: { image: string; alt: string }) {
  return <Image src={photoSrc(image, "large-size")} alt={alt} width={800} height={800} unoptimized />;
}

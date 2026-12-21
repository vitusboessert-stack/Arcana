import { useState, useEffect } from "react";
import type { HeroRenderOptions } from "../sprites/heroSprite";
import { standingStyle } from "../sprites/standing";

export function StandingAvatar({
  options,
  fallback,
}: {
  options: HeroRenderOptions;
  fallback: string;
}) {
  const key = JSON.stringify(options);
  const [image, setImage] = useState<{
    key: string;
    url: string;
    extra: string;
    behind: string;
  }>();
  useEffect(() => {
    let active = true;
    const style = standingStyle(JSON.parse(key));
    import("../sprites/renderModel")
      .then((m) => (active ? m.renderModel(style) : null))
      .then((url) => {
        if (active && url)
          setImage({ key, url, extra: style.extra, behind: style.behind });
      })
      .catch((error) => console.warn("Avatar fallback", error));
    return () => {
      active = false;
    };
  }, [key]);
  if (image?.key !== key)
    return <g dangerouslySetInnerHTML={{ __html: fallback }} />;
  return (
    <g data-avatar-model="">
      <g dangerouslySetInnerHTML={{ __html: image.behind }} />
      <image width="48" height="64" href={image.url} />
      <g dangerouslySetInnerHTML={{ __html: image.extra }} />
    </g>
  );
}

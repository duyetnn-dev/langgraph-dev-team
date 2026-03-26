import { useNode } from "@craftjs/core";
import type { UploadFile } from "antd";
import { useCallback, useMemo } from "react";
import { BaseUploadImagesSetting } from "./BaseUploadSettings";
import UploadImages from "./UploadImages";

interface BaseUploadImagesProps {
  onChange?: (fileList: UploadFile[]) => void;
  maxCount?: number;
  enableCrop?: boolean;
  cropShape?: "rect" | "round";
  redirectUrl?: string;
  openInNewTab?: boolean;
}

export default function BaseUploadImages(props: BaseUploadImagesProps) {
  const {
    connectors: { connect, drag }
  } = useNode();

  const handleRef = useCallback(
    (ref: HTMLElement | null) => {
      if (ref) {
        connect(drag(ref));
      }
    },
    [connect, drag]
  );

  const {
    onChange,
    maxCount = 6,
    enableCrop = true,
    cropShape = "rect",
    redirectUrl,
    openInNewTab = false
  } = props;

  const handleImageClick = useCallback(() => {
    if (redirectUrl) {
      window.open(
        redirectUrl,
        openInNewTab ? "_blank" : "_self",
        openInNewTab ? "noopener,noreferrer" : undefined
      );
    }
  }, [redirectUrl, openInNewTab]);

  const containerStyle = useMemo(
    () => (redirectUrl ? { cursor: "pointer" as const } : undefined),
    [redirectUrl]
  );

  return (
    <div
      ref={handleRef}
      onClick={handleImageClick}
      style={containerStyle}
      className="inline-block"
    >
      <UploadImages
        maxCount={maxCount}
        enableCrop={enableCrop}
        cropShape={cropShape}
        onChange={onChange}
      />
    </div>
  );
}

BaseUploadImages.craft = {
  props: {
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    onChange: () => {},
    maxCount: 1,
    enableCrop: true,
    cropShape: "rect",
    redirectUrl: "",
    openInNewTab: false
  },
  related: {
    settings: BaseUploadImagesSetting
  }
};

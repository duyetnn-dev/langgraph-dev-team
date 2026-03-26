/* eslint-disable @typescript-eslint/no-misused-promises */
import type { GetProp, UploadFile, UploadProps } from "antd";
import { Image, message, Upload } from "antd";
import ImgCrop from "antd-img-crop";
import { useCallback, useMemo, useState } from "react";

type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

export interface UploadImagesProps {
  maxCount?: number;
  enableCrop?: boolean;
  cropShape?: "rect" | "round";
  onChange?: ((fileList: UploadFile[]) => void) | undefined;
  defaultFileList?: UploadFile[];
}

const MAX_FILE_SIZE_MB = 2;
const ACCEPTED_TYPES = "image/jpeg,image/png";

const customRequest: NonNullable<UploadProps["customRequest"]> = options => {
  if (options.onSuccess) {
    options.onSuccess({}, new XMLHttpRequest());
  }
};

const HIDDEN_IMAGE_STYLE = { root: { display: "none" } } as const;

export default function UploadImages({
  maxCount = 6,
  enableCrop = true,
  cropShape = "rect",
  onChange,
  defaultFileList = []
}: UploadImagesProps) {
  const [messageApi, contextHolder] = message.useMessage();
  const [fileList, setFileList] = useState<UploadFile[]>(defaultFileList);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");

  const beforeUpload = useCallback(
    (file: FileType) => {
      const isJpgOrPng =
        file.type === "image/jpeg" || file.type === "image/png";
      if (!isJpgOrPng) {
        messageApi.error("You can only upload JPG/PNG file!");
        return Upload.LIST_IGNORE;
      }

      const isLt2M = file.size / 1024 / 1024 < MAX_FILE_SIZE_MB;
      if (!isLt2M) {
        messageApi.error("Image must be smaller than 2MB!");
        return Upload.LIST_IGNORE;
      }

      return enableCrop ? true : false;
    },
    [messageApi, enableCrop]
  );

  const handleChange = useCallback(
    ({ fileList: newFileList }: { fileList: UploadFile[] }) => {
      setFileList(newFileList);
      onChange?.(newFileList);
    },
    [onChange]
  );

  const onPreview = useCallback(async (file: UploadFile) => {
    let src = file.url!;
    if (!src) {
      src = await new Promise(resolve => {
        const reader = new FileReader();
        reader.readAsDataURL(file.originFileObj!);
        reader.onload = () => {
          resolve(reader.result as string);
        };
      });
    }

    setPreviewImage(src);
    setPreviewOpen(true);
  }, []);

  const handleRemove = useCallback(
    (file: UploadFile) => {
      setFileList(prev => {
        const newFileList = prev.filter(item => item.uid !== file.uid);
        onChange?.(newFileList);
        return newFileList;
      });
    },
    [onChange]
  );

  const previewConfig = useMemo(
    () => ({
      visible: previewOpen,
      onVisibleChange: (visible: boolean) => {
        setPreviewOpen(visible);
      },
      afterOpenChange: (visible: boolean) => {
        if (!visible) setPreviewImage("");
      }
    }),
    [previewOpen]
  );

  const uploadButton = fileList.length < maxCount ? "+ Upload" : null;

  const uploadNode = (
    <Upload
      listType="picture-card"
      fileList={fileList}
      onChange={handleChange}
      onPreview={onPreview}
      onRemove={handleRemove}
      customRequest={customRequest}
      beforeUpload={beforeUpload}
      maxCount={maxCount}
      multiple={!enableCrop && maxCount > 1}
      accept={ACCEPTED_TYPES}
    >
      {uploadButton}
    </Upload>
  );

  return (
    <>
      {contextHolder}
      {enableCrop ? (
        <ImgCrop
          rotationSlider
          aspectSlider
          showReset
          quality={0.8}
          fillColor="transparent"
          zoomSlider
          showGrid
          cropShape={cropShape}
          modalTitle="Chỉnh sửa ảnh"
          modalOk="Xác nhận"
          modalCancel="Hủy"
        >
          {uploadNode}
        </ImgCrop>
      ) : (
        uploadNode
      )}

      {previewImage && (
        <Image
          styles={HIDDEN_IMAGE_STYLE}
          preview={previewConfig}
          src={previewImage}
        />
      )}
    </>
  );
}

import BaseButton from "@components/ui/button/BaseButton";
import BaseColumn from "@components/ui/column/BaseColumn";
import Menu from "@components/ui/menu/Menu";
import BaseUploadImages from "@components/ui/upload/BaseUploadImages";
import { Editor } from "@craftjs/core";
import { EditorLayout } from "./components/EditorLayout";
import BaseContainer from "./user-components/BaseContainer";

const resolver = {
  BaseButton,
  BaseColumn,
  BaseContainer,
  Menu,
  BaseUploadImages
};

export default function PageBuilderPage() {
  return (
    <Editor resolver={resolver} enabled={true}>
      <EditorLayout />
    </Editor>
  );
}


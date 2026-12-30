import { EditorClient } from "@/components/editor/editor-client";

export default async function EditDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditorClient documentId={id} />;
}

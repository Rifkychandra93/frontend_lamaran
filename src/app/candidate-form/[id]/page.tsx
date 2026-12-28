import CandidateFormPageContent from "@/components/candidate-form/CandidateFormPageContent";

export default async function CandidateFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CandidateFormPageContent formId={id} />;
}

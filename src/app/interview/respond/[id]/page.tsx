import InterviewResponsePageContent from "@/components/interview-response/InterviewResponsePageContent";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function InterviewRespondPage({ params }: PageProps) {
  const resolvedParams = await params;
  return <InterviewResponsePageContent interviewId={resolvedParams.id} />;
}

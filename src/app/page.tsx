import HomePageContent from "@/components/home/HomePageContent";
import { PwaStandaloneRedirect } from "@/components/PwaStandaloneRedirect";

export default function HomePage() {
  return (
    <>
      <PwaStandaloneRedirect />
      <HomePageContent />
    </>
  );
}
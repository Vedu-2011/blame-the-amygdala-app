import { tags } from "@/lib/site";
import { Guess } from "@/components/Guess";
export const metadata = tags("/guess/", "A real study’s points light up. You guess the topic, then the trained model guesses.", "Guess the study");
export default function Page() { return <Guess />; }

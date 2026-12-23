import type { Metadata } from "next";
import { Guess } from "@/components/Guess";
export const metadata: Metadata = { title: "Guess the study", description: "A real study’s points light up. You guess the topic, then the trained model guesses." };
export default function Page() { return <Guess />; }

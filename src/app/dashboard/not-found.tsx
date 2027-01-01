import { Empty } from "@/components/app/parts";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() { return <Empty title="We couldn’t find that" text="It may have been removed, or the link is wrong." action={<ButtonLink href="/dashboard" size="sm">Back to overview</ButtonLink>} />; }

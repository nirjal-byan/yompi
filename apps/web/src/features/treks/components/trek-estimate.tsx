import { Money } from "@/components/shared/money";
import { type EstimateParts } from "../lib/format";

export function TrekEstimate({ estimate }: { estimate: EstimateParts }) {
  return (
    <>
      {estimate.prefix} <Money amountNpr={estimate.amountNpr} /> / person
    </>
  );
}

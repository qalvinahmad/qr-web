import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { BarcodeFormat } from "@/lib/barcode";

interface BarcodeFormatSelectProps {
  id: string;
  value: BarcodeFormat;
  onChange: (value: BarcodeFormat) => void;
}

/** Barcode format picker. Kept in its own module so it can be lazy-loaded with the barcode mode. */
export default function BarcodeFormatSelect({ id, value, onChange }: BarcodeFormatSelectProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as BarcodeFormat)}>
      <SelectTrigger id={id} className="w-full bg-background">
        <SelectValue placeholder="Select format" />
      </SelectTrigger>
      <SelectContent className="bg-background">
        <SelectItem value="CODE128">Code 128</SelectItem>
        <SelectItem value="EAN13">EAN-13</SelectItem>
        <SelectItem value="UPC">UPC</SelectItem>
        <SelectItem value="CODE39">Code 39</SelectItem>
      </SelectContent>
    </Select>
  );
}

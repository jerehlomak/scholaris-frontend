import { formatNextTermFee } from './formatFee';

/** Slim full-width strip showing the class's next-term fee. Renders nothing without a fee. */
export default function NextTermFeeBlock({ data, design }: { data: any; design?: any }) {
    const fee = formatNextTermFee(data?.summary?.nextTermFee);
    if (!fee) return null;
    const color = design?.primaryColor || design?.accentColor || '#0B1F4E';
    return (
        <div
            className="text-center font-bold text-[11px] py-1.5 px-2 rounded-sm"
            style={{ border: `1px solid ${color}`, color, backgroundColor: `${color}0D` }}
        >
            NEXT TERM SCHOOL FEES: {fee}
        </div>
    );
}

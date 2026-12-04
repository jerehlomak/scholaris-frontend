import React from 'react';
import SchoolHeaderBlock from './SchoolHeaderBlock';
import StudentInfoBlock from './StudentInfoBlock';
import AcademicSummaryBlock from './AcademicSummaryBlock';
import SubjectResultsBlock from './SubjectResultsBlock';
import AttendanceBlock from './AttendanceBlock';
import NarrativeCommentsBlock from './NarrativeCommentsBlock';
import RemarksBlock from './RemarksBlock';
import SignaturesBlock from './SignaturesBlock';
import DomainRatingsBlock from './DomainRatingsBlock';
import BorderedStudentInfoBlock from './BorderedStudentInfoBlock';
import NextTermFeeBlock from './NextTermFeeBlock';
import { formatNextTermFee } from './formatFee';
import GradingKeyBlock from './GradingKeyBlock';

import CommentHeaderBlock from './CommentHeaderBlock';
import CommentStudentInfoBlock from './CommentStudentInfoBlock';
import CommentSkillsGridBlock from './CommentSkillsGridBlock';
import CommentNarrativeBlock from './CommentNarrativeBlock';
import CommentSignaturesBlock from './CommentSignaturesBlock';

const BLOCK_REGISTRY: Record<string, { component: React.FC<any> }> = {
    SchoolHeaderBlock: { component: SchoolHeaderBlock },
    StudentInfoBlock: { component: StudentInfoBlock },
    AcademicSummaryBlock: { component: AcademicSummaryBlock },
    SubjectResultsBlock: { component: SubjectResultsBlock },
    AttendanceBlock: { component: AttendanceBlock },
    NarrativeCommentsBlock: { component: NarrativeCommentsBlock },
    RemarksBlock: { component: RemarksBlock },
    SignaturesBlock: { component: SignaturesBlock },
    DomainRatingsBlock: { component: DomainRatingsBlock },
    BorderedStudentInfoBlock: { component: BorderedStudentInfoBlock },
    GradingKeyBlock: { component: GradingKeyBlock },
    CommentHeaderBlock: { component: CommentHeaderBlock },
    CommentStudentInfoBlock: { component: CommentStudentInfoBlock },
    CommentSkillsGridBlock: { component: CommentSkillsGridBlock },
    CommentNarrativeBlock: { component: CommentNarrativeBlock },
    CommentSignaturesBlock: { component: CommentSignaturesBlock },
};

interface ReportCardProps {
    config: {
        blocks: any[];
        design: any;
        gradeScale: any[];
        studentFields: any;
        globalSettings?: any;
    };
    data: any;
}

export default function ReportCard({ config, data }: ReportCardProps) {
    const { blocks, design, globalSettings } = config;
    const toggles = globalSettings?.schoolSettings?.display || globalSettings?.schoolSettings?.resultConfig?.display || {};

    // Determine which blocks to show based on global toggles
    const isBlockVisible = (type: string) => {
        if (type === 'AttendanceBlock') return toggles.showAttendance ?? true;
        // "Teacher & Principal Comments" covers both comment blocks (narrative + remarks band).
        if (type === 'NarrativeCommentsBlock' || type === 'RemarksBlock') return toggles.showNarrative ?? true;
        if (type === 'AcademicSummaryBlock') return toggles.showAcademicSummaryCards ?? true;
        if (type === 'SignaturesBlock') return toggles.showSignatures ?? true;
        if (type === 'DomainRatingsBlock') return toggles.showTraits ?? true;
        return true;
    };

    const showBorder = toggles.showBorder ?? design.resultBorder ?? true;

    const layoutDensity = globalSettings?.schoolSettings?.resultConfig?.layoutDensity || 'STANDARD';
    const footerLayout = globalSettings?.schoolSettings?.resultConfig?.footerLayout || 'STACKED';

    const containerPadding = layoutDensity === 'ULTRA_COMPACT' ? 'p-3' : layoutDensity === 'COMPACT' ? 'p-5' : 'p-8';
    const blockMargin = layoutDensity === 'ULTRA_COMPACT' ? 'mb-1' : layoutDensity === 'COMPACT' ? 'mb-2' : 'mb-4';

    const renderBlock = (block: any) => {
        const BlockComponent = BLOCK_REGISTRY[block.type]?.component;
        if (!BlockComponent) return null;
        return (
            <div key={block.id} className={blockMargin}>
                <BlockComponent 
                    design={design} 
                    data={data} 
                    config={block.props || {}} 
                    masterConfig={config}
                    globalSettings={globalSettings}
                    toggles={toggles}
                />
            </div>
        );
    };

    // Separate blocks if multi-column footer is enabled
    const footerTypes = ['AttendanceBlock', 'NarrativeCommentsBlock', 'RemarksBlock', 'SignaturesBlock', 'CommentNarrativeBlock', 'CommentSignaturesBlock'];

    let renderedContent;

    // Trait ratings: templates stored without a ratings block (Heritage, Modern, Concise, Bulletin…)
    // get one inserted ahead of the comments/remarks/signatures, so a school's trait setup prints on
    // every template. A template that has the block (even switched off in Customize) is left alone,
    // and comment-based reports never get it. The "Trait Ratings" Display Toggle turns it off everywhere.
    const hasTraitSetup = Array.isArray(data?.schoolSettings?.traitConfiguration)
        && data.schoolSettings.traitConfiguration.some((tc: any) => Array.isArray(tc?.traits) && tc.traits.length > 0);
    const needsTraitBlock = hasTraitSetup
        && !blocks.some((b: any) => b.type === 'DomainRatingsBlock' || b.type === 'CommentNarrativeBlock');
    let effectiveBlocks = blocks;
    if (needsTraitBlock) {
        const traitBlock = { id: 'b-domain-ratings-auto', type: 'DomainRatingsBlock', isVisible: true, props: {} };
        const at = blocks.findIndex((b: any) => ['NarrativeCommentsBlock', 'RemarksBlock', 'SignaturesBlock', 'GradingKeyBlock'].includes(b.type));
        effectiveBlocks = at >= 0 ? [...blocks.slice(0, at), traitBlock, ...blocks.slice(at)] : [...blocks, traitBlock];
    }

    const visibleBlocks = effectiveBlocks.filter((b: any) => b.isVisible && isBlockVisible(b.type));

    // 'SIDEBAR_RIGHT' — the "Ledger" preset: one designated block (normally
    // SubjectResultsBlock) renders beside a narrow sidebar of other blocks
    // (Domain Ratings, Grading Key) instead of everything stacking full-width.
    // This is a structural property of the template itself, so it lives in
    // `design` (set once per preset) rather than the school-wide
    // `resultConfig.footerLayout` toggle above, which stays independent.
    const mainLayout = design.mainLayout || 'STACKED';
    const sidebarBlockTypes: string[] = design.sidebarBlockTypes || [];

    if (mainLayout === 'SIDEBAR_RIGHT' && sidebarBlockTypes.length > 0) {
        const pairType = design.sidebarPairBlockType || 'SubjectResultsBlock';
        const pairIndex = visibleBlocks.findIndex((b: any) => b.type === pairType);
        const beforePair = pairIndex >= 0 ? visibleBlocks.slice(0, pairIndex) : visibleBlocks;
        const pairBlock = pairIndex >= 0 ? visibleBlocks[pairIndex] : null;
        const sidebarBlocks = visibleBlocks.filter((b: any) => sidebarBlockTypes.includes(b.type));
        const afterBlocks = pairIndex >= 0
            ? visibleBlocks.slice(pairIndex + 1).filter((b: any) => !sidebarBlockTypes.includes(b.type))
            : [];

        renderedContent = (
            <>
                {beforePair.map(renderBlock)}
                {pairBlock && (
                    <div className="flex gap-4 mb-4 items-start">
                        <div className="flex-[2] min-w-0">{renderBlock(pairBlock)}</div>
                        <div className="flex-1 min-w-0 flex flex-col gap-3">{sidebarBlocks.map(renderBlock)}</div>
                    </div>
                )}
                {afterBlocks.map(renderBlock)}
            </>
        );
    } else if (mainLayout === 'SUMMARY_ATTENDANCE_PAIR') {
        // "Bulletin" preset: the Academic Summary and Attendance cards sit
        // side-by-side as a matching pair (both already support a NAVY_CARD
        // variant, see AcademicSummaryBlock/AttendanceBlock), independent of
        // the school-wide footerLayout toggle so the preset's own design
        // doesn't shift if a school has that set to STACKED elsewhere.
        const pairIndex = visibleBlocks.findIndex((b: any) => b.type === 'AcademicSummaryBlock' || b.type === 'AttendanceBlock');
        const before = pairIndex >= 0 ? visibleBlocks.slice(0, pairIndex) : visibleBlocks;
        const pairBlocks = visibleBlocks.filter((b: any) => b.type === 'AcademicSummaryBlock' || b.type === 'AttendanceBlock');
        const after = pairIndex >= 0
            ? visibleBlocks.slice(pairIndex).filter((b: any) => b.type !== 'AcademicSummaryBlock' && b.type !== 'AttendanceBlock')
            : [];

        renderedContent = (
            <>
                {before.map(renderBlock)}
                {pairBlocks.length > 0 && (
                    <div className="grid grid-cols-[2fr_1fr] gap-3 mb-3 items-start">
                        {pairBlocks.map(renderBlock)}
                    </div>
                )}
                {after.map(renderBlock)}
            </>
        );
    } else if (footerLayout === 'MULTI_COLUMN') {
        const topBlocks = visibleBlocks.filter((b: any) => !footerTypes.includes(b.type));
        const footerBlocks = visibleBlocks.filter((b: any) => footerTypes.includes(b.type));

        renderedContent = (
            <>
                {topBlocks.map(renderBlock)}
                {footerBlocks.length > 0 && (
                    <div className="flex flex-col gap-2 mt-2">
                        <div className="grid grid-cols-12 gap-5">
                            <div className="col-span-6">
                                {footerBlocks.filter((b: any) => b.type === 'AttendanceBlock').map(renderBlock)}
                            </div>
                            <div className="col-span-6">
                                {footerBlocks.filter((b: any) => ['NarrativeCommentsBlock', 'RemarksBlock', 'CommentNarrativeBlock', 'SignaturesBlock', 'CommentSignaturesBlock'].includes(b.type)).map(renderBlock)}
                            </div>
                        </div>
                    </div>
                )}
            </>
        );
    } else {
        renderedContent = visibleBlocks.map(renderBlock);
    }

    // Next-term fee: templates other than Ledger (which has it in its info grid)
    // have no fee block, so append one strip when the school's Display Toggle is on
    // and the class has a fee. Skipped if the template already shows it.
    const hasFeeInGrid = blocks.some((b: any) => b.isVisible && b.type === 'BorderedStudentInfoBlock');
    const feeText = formatNextTermFee(data?.summary?.nextTermFee);
    const showFeeStrip = !!feeText && !hasFeeInGrid && toggles.showNextTermFees !== false;

    const wrapperRef = React.useRef<HTMLDivElement>(null);
    const [scale, setScale] = React.useState(1);

    React.useLayoutEffect(() => {
        const el = wrapperRef.current;
        if (!el) return;
        const A4_HEIGHT = 1100; // slightly less than 1123px to account for browser print margins
        // Always measure the card at its natural (unscaled, 100% wide) layout. Measuring while the
        // previous scale was applied made the height depend on the scale (the box is widened by
        // 1/scale), so a card whose height sat near the limit flipped between two scales forever
        // and React aborted with "Maximum update depth exceeded" (#185).
        const prevTransform = el.style.transform;
        const prevWidth = el.style.width;
        el.style.transform = 'none';
        el.style.width = '100%';
        const height = el.scrollHeight;
        el.style.transform = prevTransform;
        el.style.width = prevWidth;
        const next = height > A4_HEIGHT ? A4_HEIGHT / height : 1;
        // Ignore tiny differences so this can never ping-pong.
        setScale(prev => (Math.abs(prev - next) < 0.005 ? prev : next));
    }, [renderedContent, showFeeStrip]);

    return (
        <div 
            className={`bg-white overflow-hidden ${showBorder ? 'border-[8px] border-double' : ''} report-card-print-wrapper`} 
            style={{ 
                width: '794px', 
                minHeight: '1123px',
                borderColor: showBorder ? (design.primaryColor || design.accentColor || '#1a7a40') : 'transparent',
                fontFamily: design.fontFamily === 'serif' ? 'Merriweather, serif' : 
                            design.fontFamily === 'mono' ? 'Fira Code, monospace' : 'Inter, sans-serif'
            }}
        >
            <div 
                ref={wrapperRef}
                className={containerPadding} 
                style={{ 
                    transform: scale < 1 ? `scale(${scale})` : 'none', 
                    transformOrigin: 'top left',
                    width: scale < 1 ? `${100 / scale}%` : '100%', // expand width so scaling down doesn't make it narrow
                }}
            >
                {renderedContent}
                {showFeeStrip && (
                    <div className={blockMargin}>
                        <NextTermFeeBlock data={data} design={design} />
                    </div>
                )}
                {design.showGeneratedFooter && (
                    <p className="text-center text-[8px] text-gray-400 italic mt-4">
                        Generated by Skcooly School Management System — {data?.schoolSettings?.schoolName || data?.school?.name || 'School'}
                    </p>
                )}
            </div>
        </div>
    );
}

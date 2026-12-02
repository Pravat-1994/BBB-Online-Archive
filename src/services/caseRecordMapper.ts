// Maps the generated Decisions type (OnlineArchive.CaseRecord) to the UI's OACase.
//
// TODO(Decisions): CaseRecord today only carries CaseTitle, Program, CaseDate,
// CaseContentText, PdfUri, Tags and CaseId. The fields marked "not on CaseRecord
// yet" need to be added to the case type in Decisions (or returned by a search
// flow) before the sample data can be switched off. Regenerate the API client
// afterwards (see UPDATING_API_CLIENT.md) and fill them in here.
import type { CaseRecord } from '../api/types/CaseRecord'
import type { OACase, ProgramCode } from './types'

const PROGRAM_CODES: ProgramCode[] = ['NAD', 'CARU', 'DSSRC', 'DAAP', 'NARB']

function toProgram(value: string): ProgramCode {
  const hit = PROGRAM_CODES.find((p) => value?.toUpperCase().includes(p))
  return hit ?? 'NAD'
}

/** Splits plain case text into sections on lines that look like headings. */
function sectionsFromText(text: string): OACase['sections'] {
  const lines = (text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const sections: OACase['sections'] = []
  for (const line of lines) {
    const isHeading = line.length < 60 && !/[.:;]$/.test(line) && /^[A-Z]/.test(line)
    if (isHeading || !sections.length) {
      sections.push({ id: line.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || `s${sections.length}`, title: isHeading ? line : 'Decision', blocks: [] })
      if (isHeading) continue
    }
    sections[sections.length - 1].blocks.push({ type: 'p', text: line })
  }
  return sections
}

export function fromCaseRecord(r: CaseRecord): OACase {
  const date = r.CaseDate ? new Date(r.CaseDate).toISOString().slice(0, 10) : ''
  return {
    id: r.CaseId || r.EntityId,
    caseNumber: r.CaseId,
    program: toProgram(r.Program),
    date,
    title: r.CaseTitle || r.EntityName,
    pdfUrl: r.PdfUri,
    issues: r.Tags ?? [],
    sections: sectionsFromText(r.CaseContentText),
    // ---- not on CaseRecord yet ----
    advertiser: '',
    challenger: '',
    product: '',
    productType: '',
    industry: '',
    caseType: '',
    disposition: '',
    documents: ['Case Report'],
    keyTakeaways: [],
    footnotes: [],
    pressRelease: [],
    abstract: [],
    relatedIds: [],
  }
}

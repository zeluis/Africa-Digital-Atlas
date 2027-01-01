import { ReportCategory } from './reportsData';
import {
  AfriataPillar,
  AfriataSection,
  AfriataPublicationType,
  AfriataAuthor,
} from '../types/afriataReport';

export interface NotebookMetadataHeader {
  id?: string;
  title?: string;
  subtitle?: string | null;
  date?: string;
  version?: string;
  category?: ReportCategory | string;
  categoryLabel?: string;
  categoryColor?: string;
  author?: {
    name?: string;
    type?: string;
    role?: string;
    platform?: string;
    affiliation?: string;
  } | string;
  authors?: string[] | string | AfriataAuthor[];
  institutions?: string[] | string;
  publication?: {
    series?: string;
    type?: string;
    status?: string;
    edition?: string;
    language?: string;
    citationStyle?: string;
    category?: string;
    seriesNumber?: string;
    jelCodes?: string[];
  };
  research?: {
    disciplines?: string[];
    methodology?: string | string[];
    jelCodes?: string[];
    temporal_scope?: string;
    geographic_scope?: string;
  };
  ai_assistance?: {
    enabled?: boolean;
    system?: string;
    role?: string[];
    status?: string;
    disclosure?: string;
    accountability?: string;
  };
  publicationDate?: string;
  readingTimeMinutes?: number;
  readTimeMinutes?: number;
  doi?: string;
  classification?: string;
  section?: AfriataSection | string;
  pillar?: AfriataPillar | string;
  disciplines?: string[];
  regions?: string[];
  countries?: string[];
  keywords?: string[];
  subjects?: string[];
  tags?: string[];
  relatedEthnicNodes?: string[];
  icon?: string;
  featured?: boolean;
  publication_type?: AfriataPublicationType;
  seriesNumber?: string;
  jelCodes?: string[];
}

function parseYamlValue(valStr: string): string | number | boolean | null | string[] {
  if (valStr === '' || valStr === '[' || valStr === '[]') {
    return [];
  }
  if (valStr.startsWith('[') && valStr.endsWith(']')) {
    return valStr
      .slice(1, -1)
      .split(',')
      .map(s => s.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  }
  const cleanVal = valStr.replace(/^["']|["']$/g, '');
  if (!isNaN(Number(cleanVal)) && cleanVal !== '') {
    return Number(cleanVal);
  }
  if (cleanVal.toLowerCase() === 'true') return true;
  if (cleanVal.toLowerCase() === 'false') return false;
  if (cleanVal.toLowerCase() === 'null') return null;
  return cleanVal;
}

/**
 * Parses YAML frontmatter between leading --- delimiters.
 * Supports both flat key-value frontmatter and nested YAML blocks (author, publication, research, ai_assistance).
 */
export function parseFrontmatter(rawText: string): { frontmatter: Partial<NotebookMetadataHeader>; body: string } {
  // Clean any accidental leading code fence before ---
  const cleanedRaw = rawText.replace(/^\s*```[a-zA-Z]*\s*[\r\n]+(?=---)/, '');
  const frontmatterRegex = /^---\s*[\r\n]+([\s\S]*?)[\r\n]+---\s*(?:[\r\n]+```[a-zA-Z]*\s*)?[\r\n]+([\s\S]*)$/;
  const match = cleanedRaw.match(frontmatterRegex);

  if (!match) {
    return { frontmatter: {}, body: cleanedRaw };
  }

  const rawYaml = match[1];
  const body = match[2].replace(/^\s*```\s*[\r\n]+/, '');
  type YamlValue = string | number | boolean | null | string[];
  type FrontmatterValue = YamlValue | Record<string, YamlValue>;
  const frontmatter: Record<string, FrontmatterValue> = {};

  const isNestedObject = (val: FrontmatterValue | undefined): val is Record<string, YamlValue> =>
    Boolean(val) && typeof val === 'object' && !Array.isArray(val);

  const lines = rawYaml.split('\n');
  let topKey: string | null = null;
  let subKey: string | null = null;

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r$/, '');
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const indent = line.search(/\S/);

    // 1. List item (- value)
    if (trimmed.startsWith('- ')) {
      const val = trimmed.replace(/^-\s*/, '').replace(/^["']|["']$/g, '').trim();
      if (topKey && subKey) {
        const currentTop = frontmatter[topKey];
        if (isNestedObject(currentTop)) {
          const currentSub = currentTop[subKey];
          if (Array.isArray(currentSub)) {
            currentSub.push(val);
          } else {
            currentTop[subKey] = [val];
          }
        }
      } else if (topKey) {
        const currentTop = frontmatter[topKey];
        if (Array.isArray(currentTop)) {
          currentTop.push(val);
        } else {
          frontmatter[topKey] = [val];
        }
      }
      continue;
    }

    // 2. Indented nested key (e.g., under author:, publication:, research:, ai_assistance:)
    if (indent >= 2 && topKey) {
      const subMatch = trimmed.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (subMatch) {
        subKey = subMatch[1].trim();
        const valStr = subMatch[2].trim();
        let currentTop = frontmatter[topKey];
        if (!isNestedObject(currentTop)) {
          currentTop = {};
          frontmatter[topKey] = currentTop;
        }
        currentTop[subKey] = valStr === '' ? [] : parseYamlValue(valStr);
        continue;
      }
    }

    // 3. Top-level key (indent 0)
    const kvMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (kvMatch) {
      topKey = kvMatch[1].trim();
      subKey = null;
      const valStr = kvMatch[2].trim();
      frontmatter[topKey] = valStr === '' ? [] : parseYamlValue(valStr);
    }
  }

  // Normalize nested structures onto top-level convenience fields if not already set
  if (frontmatter.readTimeMinutes && !frontmatter.readingTimeMinutes) {
    frontmatter.readingTimeMinutes = Number(frontmatter.readTimeMinutes);
  }
  const researchBlock = frontmatter.research;
  if (isNestedObject(researchBlock)) {
    if (Array.isArray(researchBlock.disciplines) && !frontmatter.disciplines) {
      frontmatter.disciplines = researchBlock.disciplines;
    }
    if (Array.isArray(researchBlock.jelCodes) && !frontmatter.jelCodes) {
      frontmatter.jelCodes = researchBlock.jelCodes;
    }
  }
  const publicationBlock = frontmatter.publication;
  if (isNestedObject(publicationBlock)) {
    if (publicationBlock.seriesNumber && !frontmatter.seriesNumber) {
      frontmatter.seriesNumber = publicationBlock.seriesNumber;
    }
    if (Array.isArray(publicationBlock.jelCodes) && !frontmatter.jelCodes) {
      frontmatter.jelCodes = publicationBlock.jelCodes;
    }
  }

  return { frontmatter: frontmatter as Partial<NotebookMetadataHeader>, body };
}

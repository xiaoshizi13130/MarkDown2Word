import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  HeadingLevel, 
  AlignmentType,
  BorderStyle,
  convertInchesToTwip,
  ShadingType
} from 'docx';
import { lexer, Tokens } from 'marked';

// --- Theme Colors (Matching Tailwind Slate) ---
const COLORS = {
  text: "334155",       // slate-700
  heading: "0F172A",    // slate-900
  codeBg: "F1F5F9",     // slate-100
  codeText: "DB2777",   // pink-600 (often used for inline code in prose)
  border: "E2E8F0",     // slate-200
  quote: "64748B"       // slate-500
};

// --- Helper: Parse Inline Styles ---
// Handles: **bold**, *italic*, `code`
const parseInline = (text: string): TextRun[] => {
  const parts: TextRun[] = [];
  // Regex matches: **bold**, *italic*, `code`, or normal text
  const regex = /(\*\*[^*]+\*\*)|(\*[^*]+\*)|(`[^`]+`)|([^*`]+)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const fullMatch = match[0];
    
    if (fullMatch.startsWith('**') && fullMatch.endsWith('**')) {
      parts.push(new TextRun({
        text: fullMatch.slice(2, -2),
        bold: true,
        color: COLORS.heading // Bold usually implies stronger emphasis/darker
      }));
    } else if (fullMatch.startsWith('*') && fullMatch.endsWith('*')) {
      parts.push(new TextRun({
        text: fullMatch.slice(1, -1),
        italics: true,
      }));
    } else if (fullMatch.startsWith('`') && fullMatch.endsWith('`')) {
      parts.push(new TextRun({
        text: " " + fullMatch.slice(1, -1) + " ", // Add slight padding
        font: "Courier New",
        color: COLORS.codeText,
        shading: {
            type: ShadingType.CLEAR,
            fill: COLORS.codeBg,
        }
      }));
    } else {
      parts.push(new TextRun({
        text: fullMatch,
      }));
    }
  }

  if (parts.length === 0) {
      parts.push(new TextRun(text));
  }
  
  return parts;
};

export const markdownToDocx = async (markdown: string): Promise<Blob> => {
  const tokens = lexer(markdown);
  const children: Paragraph[] = [];

  tokens.forEach((token) => {
    // --- Headings ---
    if (token.type === 'heading') {
      const headingToken = token as Tokens.Heading;
      let headingLevel = HeadingLevel.HEADING_1;
      // Map depth to Heading Level
      switch(headingToken.depth) {
          case 1: headingLevel = HeadingLevel.HEADING_1; break;
          case 2: headingLevel = HeadingLevel.HEADING_2; break;
          case 3: headingLevel = HeadingLevel.HEADING_3; break;
          case 4: headingLevel = HeadingLevel.HEADING_4; break;
          case 5: headingLevel = HeadingLevel.HEADING_5; break;
          default: headingLevel = HeadingLevel.HEADING_6;
      }

      children.push(
        new Paragraph({
          children: [new TextRun({ text: headingToken.text })],
          heading: headingLevel,
          spacing: { before: 400, after: 200 }, // More breathing room
        })
      );
    } 
    // --- Paragraphs ---
    else if (token.type === 'paragraph') {
      const pToken = token as Tokens.Paragraph;
      children.push(
        new Paragraph({
          children: parseInline(pToken.text),
          spacing: { line: 360, after: 240 }, // 1.5 Line spacing, margin bottom
          style: "Normal"
        })
      );
    }
    // --- Code Blocks ---
    else if (token.type === 'code') {
        const codeToken = token as Tokens.Code;
        // Split lines to maintain formatting within the paragraph
        const lines = codeToken.text.split('\n');
        const runs = lines.flatMap((line, idx) => [
            new TextRun({
                text: line,
                font: "Courier New",
                size: 20, // 10pt
                color: COLORS.text
            }),
            ...(idx < lines.length - 1 ? [new TextRun({ break: 1 })] : [])
        ]);

        children.push(
            new Paragraph({
                children: runs,
                shading: {
                    type: ShadingType.CLEAR,
                    fill: COLORS.codeBg,
                },
                spacing: { before: 240, after: 240 },
                indent: { left: 240, right: 240 }, // Padding effect
                border: {
                    left: { style: BorderStyle.SINGLE, size: 4, space: 10, color: COLORS.border }
                }
            })
        );
    }
    // --- Lists ---
    else if (token.type === 'list') {
      const listToken = token as Tokens.List;
      listToken.items.forEach((item) => {
        children.push(
          new Paragraph({
            children: parseInline(item.text),
            bullet: listToken.ordered ? undefined : { level: 0 },
            numbering: listToken.ordered ? { reference: "default-numbering", level: 0 } : undefined,
            spacing: { after: 120 },
          })
        );
      });
    }
    // --- Blockquotes ---
    else if (token.type === 'blockquote') {
        const quoteToken = token as Tokens.Blockquote;
        const text = quoteToken.text || "";
        children.push(
            new Paragraph({
                children: [
                    new TextRun({
                        text: text,
                        italics: true,
                        color: COLORS.quote
                    })
                ],
                indent: { left: 720 }, // 0.5 inch indent
                border: {
                    left: { style: BorderStyle.SINGLE, size: 24, space: 200, color: "CBD5E1" } // Thick left border
                },
                spacing: { before: 240, after: 240 }
            })
        )
    }
    // --- Horizontal Rule ---
    else if (token.type === 'hr') {
         children.push(
            new Paragraph({
                border: {
                    bottom: { style: BorderStyle.SINGLE, size: 6, color: COLORS.border }
                },
                spacing: { before: 240, after: 240 }
            })
        );
    }
  });

  // --- Document Definition with Global Styles ---
  const doc = new Document({
    numbering: {
        config: [
            {
                reference: "default-numbering",
                levels: [
                    {
                        level: 0,
                        format: "decimal",
                        text: "%1.",
                        alignment: AlignmentType.START,
                        style: {
                            paragraph: {
                                indent: { left: 720, hanging: 260 },
                            },
                        },
                    },
                ],
            },
        ],
    },
    styles: {
        default: {
            document: {
                run: {
                    font: "Arial", // Match web sans-serif
                    size: 24, // 12pt
                    color: COLORS.text,
                },
                paragraph: {
                    spacing: { line: 360 }, // 1.5 line height
                }
            },
            heading1: {
                run: {
                    font: "Arial",
                    size: 56, // 28pt
                    bold: true,
                    color: COLORS.heading,
                },
                paragraph: { spacing: { before: 480, after: 240 } },
            },
            heading2: {
                run: {
                    font: "Arial",
                    size: 44, // 22pt
                    bold: true,
                    color: COLORS.heading,
                },
                paragraph: { spacing: { before: 400, after: 200 } },
            },
            heading3: {
                run: {
                    font: "Arial",
                    size: 36, // 18pt
                    bold: true,
                    color: COLORS.heading,
                },
                paragraph: { spacing: { before: 320, after: 160 } },
            }
        },
    },
    sections: [
      {
        properties: {
             page: {
                margin: {
                    top: convertInchesToTwip(1),
                    right: convertInchesToTwip(1),
                    bottom: convertInchesToTwip(1),
                    left: convertInchesToTwip(1),
                },
            },
        },
        children: children,
      },
    ],
  });

  return await Packer.toBlob(doc);
};
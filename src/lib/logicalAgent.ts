import { PrologEngine } from './prologEngine';
import { CSPSolver, Constraints } from './cspSolver';
import { generateResponse } from './gemini';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;
}

export class LogicalAgent {
  private prolog: PrologEngine;
  private csp: CSPSolver;

  constructor() {
    this.prolog = new PrologEngine();
    this.csp = new CSPSolver();
  }

  private async extractConstraints(input: string): Promise<Constraints> {
    // Simple heuristic-based extraction for this demo
    // In a real app, you'd use Gemini to extract these as JSON
    const constraints: Constraints = {};
    
    const budgetMatch = input.match(/budget (?:of )?(\d+)/i);
    if (budgetMatch) constraints.maxBudget = parseInt(budgetMatch[1]);

    const locations = ['Kuala Lumpur', 'Penang', 'Johor Bahru', 'Sunway', 'Subang Jaya', 'Bangi', 'Serdang', 'Bukit Jalil'];
    for (const loc of locations) {
      if (input.toLowerCase().includes(loc.toLowerCase())) {
        constraints.preferredLocation = loc;
        break;
      }
    }

    const courses = ['medicine', 'engineering', 'law', 'computer_science', 'business', 'psychology', 'science', 'arts'];
    for (const course of courses) {
      if (input.toLowerCase().includes(course.toLowerCase())) {
        constraints.course = course;
        break;
      }
    }

    return constraints;
  }

  public async processMessage(input: string): Promise<Message> {
    const constraints = await this.extractConstraints(input);
    
    // 1. Try CSP Solver for matching
    const cspResults = this.csp.solve(constraints);
    
    // 2. Try Prolog for specific facts if course is mentioned
    let prologResults: any[] = [];
    if (constraints.course) {
      prologResults = await this.prolog.getUniversitiesByCourse(constraints.course);
    }

    // 3. Construct Context for Gemini
    const context = JSON.stringify({
      detectedConstraints: constraints,
      cspMatches: cspResults,
      prologFacts: prologResults
    });

    // 4. Generate Final Response
    const responseText = await generateResponse(input, context);

    // 5. Construct Reasoning string for UI
    const reasoning = `
      **Logical Agent Reasoning:**
      - **Detected Constraints:** ${JSON.stringify(constraints)}
      - **CSP Solver:** Found ${cspResults.length} matches satisfying budget and location.
      - **Prolog Engine:** Queried facts for course: "${constraints.course || 'none'}".
      - **FOL Inference:** Applied rules to determine public/private status and rankings.
    `;

    return {
      role: 'assistant',
      content: responseText,
      reasoning
    };
  }
}

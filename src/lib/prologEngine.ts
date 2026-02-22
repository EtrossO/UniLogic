// Malaysian University Knowledge Base
const universityKB = `
% Facts: university(Name, Type, Location, Rank)
university(um, public, kuala_lumpur, 1).
university(upm, public, serdang, 2).
university(ukm, public, bangi, 3).
university(usm, public, penang, 4).
university(utm, public, johor_bahru, 5).
university(taylors, private, subang_jaya, 6).
university(sunway, private, sunway, 7).
university(monash, private, sunway, 8).
university(apu, private, bukit_jalil, 9).

% Facts: offers(University, Course)
offers(um, medicine).
offers(um, engineering).
offers(um, law).
offers(upm, agriculture).
offers(upm, veterinary).
offers(ukm, medicine).
offers(ukm, social_science).
offers(usm, science).
offers(usm, arts).
offers(utm, engineering).
offers(utm, computer_science).
offers(taylors, hospitality).
offers(taylors, business).
offers(sunway, business).
offers(sunway, psychology).
offers(monash, medicine).
offers(monash, business).
offers(apu, computer_science).
offers(apu, engineering).

% Rules
is_public(X) :- university(X, public, _, _).
is_private(X) :- university(X, private, _, _).
located_in(X, L) :- university(X, _, L, _).
top_ranked(X) :- university(X, _, _, R), R =< 3.

% Find university by course and location
suitable_uni(Uni, Course, Loc) :- offers(Uni, Course), located_in(Uni, Loc).
`;

export class PrologEngine {
  private session: any;
  private isReady: boolean = false;

  constructor() {
    this.init();
  }

  private async init() {
    try {
      // Ensure shims are set before importing
      const g = (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {})) as any;
      g.tau_file_system = g.tau_file_system || {};
      g.tau_user_input = g.tau_user_input || {};
      g.tau_user_output = g.tau_user_output || {};

      // Dynamic import to avoid top-level ReferenceErrors
      const plModule = await import('tau-prolog');
      let prolog = plModule as any;
      if (prolog && prolog.default) prolog = prolog.default;
      
      if (!prolog || typeof prolog.create !== 'function') {
        // Fallback to global if import failed to provide the object
        prolog = (window as any).pl;
      }
      
      if (!prolog || typeof prolog.create !== 'function') {
        console.error("Tau-Prolog not found or invalid. Logic engine disabled.");
        return;
      }

      this.session = prolog.create();
      this.session.consult(universityKB);
      this.isReady = true;
      console.log("Prolog Engine Initialized Successfully");
    } catch (e) {
      console.error("Failed to initialize Prolog engine:", e);
    }
  }

  public async query(queryString: string): Promise<any[]> {
    // Wait for initialization if called too early
    let attempts = 0;
    while (!this.isReady && attempts < 20) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }

    if (!this.isReady) {
      console.warn("Prolog engine not ready for query:", queryString);
      return [];
    }
    
    return new Promise((resolve) => {
      const results: any[] = [];
      try {
        this.session.query(queryString);
        this.session.answers((answer: any) => {
          if (answer === false) {
            resolve(results);
          } else {
            // Extract variables
            const result: any = {};
            for (const variable in answer.links) {
              result[variable] = answer.links[variable].toString();
            }
            results.push(result);
          }
        });
      } catch (e) {
        console.error("Prolog query error:", e);
        resolve([]);
      }
    });
  }

  public async getUniversitiesByCourse(course: string) {
    return this.query(`offers(Uni, ${course.toLowerCase()}), university(Uni, Type, Loc, Rank).`);
  }

  public async getTopUniversities() {
    return this.query(`top_ranked(Uni), university(Uni, Type, Loc, Rank).`);
  }
}

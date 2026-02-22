/**
 * A simple CSP Solver for University Selection
 * Variables: University
 * Domains: List of universities
 * Constraints: Budget, Location, Course
 */

export interface University {
  id: string;
  name: string;
  type: 'public' | 'private';
  location: string;
  annualFee: number;
  courses: string[];
}

export const UNIVERSITIES: University[] = [
  { id: 'um', name: 'University of Malaya', type: 'public', location: 'Kuala Lumpur', annualFee: 2000, courses: ['medicine', 'engineering', 'law'] },
  { id: 'upm', name: 'Universiti Putra Malaysia', type: 'public', location: 'Serdang', annualFee: 1500, courses: ['agriculture', 'veterinary', 'science'] },
  { id: 'ukm', name: 'Universiti Kebangsaan Malaysia', type: 'public', location: 'Bangi', annualFee: 1800, courses: ['medicine', 'social_science', 'law'] },
  { id: 'usm', name: 'Universiti Sains Malaysia', type: 'public', location: 'Penang', annualFee: 1600, courses: ['science', 'arts', 'pharmacy'] },
  { id: 'utm', name: 'Universiti Teknologi Malaysia', type: 'public', location: 'Johor Bahru', annualFee: 1700, courses: ['engineering', 'computer_science'] },
  { id: 'taylors', name: "Taylor's University", type: 'private', location: 'Subang Jaya', annualFee: 35000, courses: ['hospitality', 'business', 'architecture'] },
  { id: 'sunway', name: 'Sunway University', type: 'private', location: 'Sunway', annualFee: 30000, courses: ['business', 'psychology', 'arts'] },
  { id: 'monash', name: 'Monash University Malaysia', type: 'private', location: 'Sunway', annualFee: 45000, courses: ['medicine', 'business', 'engineering'] },
  { id: 'apu', name: 'Asia Pacific University', type: 'private', location: 'Bukit Jalil', annualFee: 25000, courses: ['computer_science', 'engineering', 'design'] },
];

export interface Constraints {
  maxBudget?: number;
  preferredLocation?: string;
  course?: string;
}

export class CSPSolver {
  public solve(constraints: Constraints): University[] {
    return UNIVERSITIES.filter(uni => {
      // Constraint 1: Budget
      if (constraints.maxBudget && uni.annualFee > constraints.maxBudget) {
        return false;
      }

      // Constraint 2: Location
      if (constraints.preferredLocation && uni.location.toLowerCase() !== constraints.preferredLocation.toLowerCase()) {
        return false;
      }

      // Constraint 3: Course
      if (constraints.course && !uni.courses.includes(constraints.course.toLowerCase())) {
        return false;
      }

      return true;
    });
  }
}

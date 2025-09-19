import decode from '../../decode';
import { Vehicle } from '../../../../modules/products/products.type';

/**
 * Vehicle-related helper functions
 */
export class VehicleHelpers {

    /**
     * Get vehicle details from query and URL parameters
     */
    static getVehicleDetails(queryVehicle: Vehicle, urlVehicle: Vehicle): Vehicle | null {
        const vehicleDetails = {
            make: decode(queryVehicle?.make || urlVehicle?.make),
            model: decode(queryVehicle?.model || urlVehicle?.model),
            year: decode(queryVehicle?.year || urlVehicle?.year),
            submodel: decode(queryVehicle?.submodel || urlVehicle?.submodel),
            cylinders: decode(queryVehicle?.cylinders || urlVehicle?.cylinders),
            liter: decode(queryVehicle?.liter || urlVehicle?.liter),
        };

        return vehicleDetails.year && vehicleDetails.make && vehicleDetails.model
            ? vehicleDetails
            : null;
    }

    /**
     * Get selected vehicle information
     */
    static getSelectedVehicle(vehicle?: Vehicle): Vehicle {
        return vehicle || {
            cylinders: '',
            liter: '',
            make: '',
            model: '',
            submodel: '',
            year: '',
        };
    }

    /**
     * Validate vehicle information
     */
    static isValidVehicle(vehicle: Vehicle): boolean {
        return !!(vehicle?.make && vehicle?.model && vehicle?.year);
    }

    /**
     * Check if vehicle fits the product
     */
    static checkVehicleFitment(vehicle: Vehicle, fitNotes: any[]): {
        isVehicleFit: boolean;
        hasFitNote: boolean;
        matchingFitNote?: any;
    } {
        if (!fitNotes?.length || !this.isValidVehicle(vehicle)) {
            return {
                isVehicleFit: false,
                hasFitNote: false,
            };
        }

        const matchingFitNote = fitNotes.find(fitNote => {
            return this.matchesVehicle(vehicle, fitNote);
        });

        return {
            isVehicleFit: !!matchingFitNote,
            hasFitNote: fitNotes.some(fitNote => !!fitNote.fnotes),
            matchingFitNote,
        };
    }

    /**
     * Check if a fit note matches the vehicle
     */
    static matchesVehicle(vehicle: Vehicle, fitNote: any): boolean {
        const vehicleYear = parseInt(vehicle.year, 10);
        const fitNoteYear = this.parseFitNoteYear(fitNote.year);

        // Check year range
        if (fitNoteYear.from && fitNoteYear.to) {
            if (vehicleYear < fitNoteYear.from || vehicleYear > fitNoteYear.to) {
                return false;
            }
        } else if (fitNoteYear.single && vehicleYear !== fitNoteYear.single) {
            return false;
        }

        // Check make
        if (fitNote.make && fitNote.make.toLowerCase() !== vehicle.make.toLowerCase()) {
            return false;
        }

        // Check model
        if (fitNote.model && fitNote.model.toLowerCase() !== vehicle.model.toLowerCase()) {
            return false;
        }

        // Check submodel if specified
        if (fitNote.submodel && vehicle.submodel) {
            if (fitNote.submodel.toLowerCase() !== vehicle.submodel.toLowerCase()) {
                return false;
            }
        }

        // Check engine specifications
        if (fitNote.engine && vehicle.liter) {
            if (!this.matchesEngine(fitNote.engine, vehicle.liter, vehicle.cylinders)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Parse fit note year information
     */
    static parseFitNoteYear(yearString: string): {
        from?: number;
        to?: number;
        single?: number;
    } {
        if (!yearString) {
            return {};
        }

        // Handle year ranges (e.g., "2010-2015")
        if (yearString.includes('-')) {
            const [from, to] = yearString.split('-').map(y => parseInt(y.trim(), 10));
            return { from, to };
        }

        // Handle single year
        const singleYear = parseInt(yearString.trim(), 10);
        return isNaN(singleYear) ? {} : { single: singleYear };
    }

    /**
     * Check if engine specifications match
     */
    static matchesEngine(fitNoteEngine: string, vehicleLiter: string, vehicleCylinders?: string): boolean {
        if (!fitNoteEngine || !vehicleLiter) {
            return true; // No engine restriction
        }

        const engineLower = fitNoteEngine.toLowerCase();
        const literLower = vehicleLiter.toLowerCase();

        // Check for liter match
        if (engineLower.includes(literLower)) {
            return true;
        }

        // Check for cylinder match if available
        if (vehicleCylinders && engineLower.includes(vehicleCylinders.toLowerCase())) {
            return true;
        }

        return false;
    }

    /**
     * Generate vehicle display string
     */
    static getVehicleDisplayString(vehicle: Vehicle): string {
        if (!this.isValidVehicle(vehicle)) {
            return '';
        }

        let display = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

        if (vehicle.submodel) {
            display += ` ${vehicle.submodel}`;
        }

        if (vehicle.liter) {
            display += ` ${vehicle.liter}L`;
        }

        if (vehicle.cylinders) {
            display += ` ${vehicle.cylinders}cyl`;
        }

        return display.trim();
    }

    /**
     * Get vehicle title for product pages
     */
    static getVehicleTitle(vehicle: Vehicle, part?: string): string {
        const vehicleString = this.getVehicleDisplayString(vehicle);

        if (!vehicleString) {
            return part || '';
        }

        return part ? `${vehicleString} ${part}` : vehicleString;
    }

    /**
     * Extract year range from string
     */
    static extractYearRange(yearString: string): number[] {
        const yearInfo = this.parseFitNoteYear(yearString);

        if (yearInfo.from && yearInfo.to) {
            const years = [];
            for (let year = yearInfo.from; year <= yearInfo.to; year++) {
                years.push(year);
            }
            return years;
        }

        if (yearInfo.single) {
            return [yearInfo.single];
        }

        return [];
    }

    /**
     * Normalize vehicle data for comparison
     */
    static normalizeVehicle(vehicle: Vehicle): Vehicle {
        return {
            make: vehicle.make?.toLowerCase().trim() || '',
            model: vehicle.model?.toLowerCase().trim() || '',
            year: vehicle.year?.trim() || '',
            submodel: vehicle.submodel?.toLowerCase().trim() || '',
            cylinders: vehicle.cylinders?.trim() || '',
            liter: vehicle.liter?.trim() || '',
        };
    }

    /**
     * Check if two vehicles are equivalent
     */
    static areVehiclesEqual(vehicle1: Vehicle, vehicle2: Vehicle): boolean {
        const norm1 = this.normalizeVehicle(vehicle1);
        const norm2 = this.normalizeVehicle(vehicle2);

        return (
            norm1.make === norm2.make &&
            norm1.model === norm2.model &&
            norm1.year === norm2.year &&
            norm1.submodel === norm2.submodel &&
            norm1.cylinders === norm2.cylinders &&
            norm1.liter === norm2.liter
        );
    }
}
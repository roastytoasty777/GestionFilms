export class UserFilmList {
    id?: number;
    username!: string;
    favorites!: number[];  // Array of film IDs
    watchLater!: number[]; // Array of film IDs
    watched!: number[];    // Array of film IDs
}


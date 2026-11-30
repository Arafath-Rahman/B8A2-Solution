type userRole = "attendee" | "organizer";

export interface IUser {
  name: string;
  email: string;
  password: string;
  role?: userRole;
}

export interface IUserLogin extends Pick<IUser, "email" | "password"> {}

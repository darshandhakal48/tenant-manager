export type ActionState<T = Record<string, never>> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
};

export const initialActionState: ActionState = {
  success: false,
  message: "",
};

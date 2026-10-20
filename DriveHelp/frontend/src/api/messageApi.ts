import apiClient from "./apiClient";
import { Message } from "../types/message";

export const getMessages = async (companyId: string): Promise<Message[]> => {
  const response = await apiClient.get<Message[]>(`/messages/${companyId}`);
  return response.data;
};

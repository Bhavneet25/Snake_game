import apiClient from "./apiClient";
import { Company } from "../types/company";

export interface CreateCompanyPayload {
  companyName: string;
  package: string;
  eligibility: string;
  driveDate: string;
  registrationLink: string;
  description: string;
}

export const createCompany = async (payload: CreateCompanyPayload): Promise<Company> => {
  const response = await apiClient.post<Company>("/companies", payload);
  return response.data;
};

export const getCompanies = async (): Promise<Company[]> => {
  const response = await apiClient.get<Company[]>("/companies");
  return response.data;
};

export const getCompanyById = async (id: string): Promise<Company> => {
  const response = await apiClient.get<Company>(`/companies/${id}`);
  return response.data;
};

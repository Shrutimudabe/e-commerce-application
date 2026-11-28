
import api from "./axios";
import type { Address, AddressRequest } from "../types/address";

export const getAddresses = async (
  userId: number
): Promise<Address[]> => {
  const response = await api.get<Address[]>(`/addresses/${userId}`);
  return response.data;
};

export const addAddress = async (
  userId: number,
  data: AddressRequest
): Promise<Address> => {
  const response = await api.post<Address>(
    `/addresses/${userId}`,
    data
  );

  return response.data;
};

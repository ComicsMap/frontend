import { CreateUserData, CreateUserResponse } from '@comics-map/shared/types';
import requester from '@lib/requester';

const BASE_URL = '/users';

export const createUser = async (data: CreateUserData) =>
  requester().post<CreateUserResponse>(BASE_URL, data);

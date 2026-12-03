import axios from "axios";
import { getApiBaseUrl } from "@/lib/tenant";


export const  apiClient = axios.create({
    baseURL:getApiBaseUrl(),
    withCredentials:true,
    headers:{
        'Content-Type':'application/json',

    },})

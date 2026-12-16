import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth, useUser } from "@clerk/clerk-react";

axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

// The API answers errors with { success: false, message } and a real status code.
// Show that message instead of axios' generic "Request failed with status code 400".
axios.interceptors.response.use(undefined, (error) => {
  const message = error.response?.data?.message;
  if (message) error.message = message;
  else if (!error.response) error.message = "Can't reach the server. Check your internet and try again.";
  return Promise.reject(error);
});

const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
  const currency = import.meta.env.VITE_CURRENCY || "₹";
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [carsLoading, setCarsLoading] = useState(true);
  const [searchedCities, setSearchedCities] = useState([]);
  const [showAgencyReg, setShowAgencyReg] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  // true once we know the user's role (or that nobody is signed in)
  const [roleChecked, setRoleChecked] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth()

  
  const getUser = async ()=>{
    try {
      const {data} = await axios.get('/api/user', {headers: {Authorization: `Bearer ${await getToken()}`}})
      if(data.success){
        setIsOwner(data.role === "agencyOwner")
        setSearchedCities(data.recentSearchedCities)
        setRoleChecked(true)
      }
    } catch (error) {
      setRoleChecked(true)
      toast.error(error.message)
    }
  }


  const getCars = async ()=>{
    try {
      const {data} = await axios.get("/api/cars")
      if(data.success){
        setCars(data.cars)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setCarsLoading(false)
    }
  }


  useEffect(()=>{
    if(user){
      getUser()
    }else if(isLoaded){
      setIsOwner(false)
      setRoleChecked(true)
    }
  }, [user, isLoaded])


  useEffect(()=>{
    getCars()
  }, [])


  const value = {
    axios,
    user,
    getToken,
    navigate,
    cars,
    setCars,
    carsLoading,
    getCars,
    currency,
    searchedCities,
    setSearchedCities,
    showAgencyReg,
    setShowAgencyReg,
    isOwner,
    setIsOwner,
    roleChecked,
    searchQuery,
    setSearchQuery,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAppContext = () => useContext(AppContext);

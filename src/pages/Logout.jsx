import { useEffect } from "react";
import { useNavigate } from "react-router";
import Cookies from "universal-cookie";

export default function Logout(){
    const navigate = useNavigate();
    useEffect(() => {
        const cookies = new Cookies();
        cookies.remove("SID");
        navigate("/login");
    }, []);

    return <></>;
}
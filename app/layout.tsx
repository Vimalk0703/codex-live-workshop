import "./style.css";
import {brand} from "./store";
export const metadata={title:brand+" | Sports court bookings",description:"Find and book sports courts across Tamil Nadu."};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

import AuthCard from "@/components/app/AuthCard";
import ForgotForm from "./ForgotForm";
export const metadata = { title: "Reset password · Crainx" };
export default function Forgot() {
  return <AuthCard title="Reset your password" sub="Enter your email and we’ll send you a link to choose a new one."><ForgotForm /></AuthCard>;
}

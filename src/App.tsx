import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Dashboard } from "@/pages/Dashboard";
import { OrderList } from "@/pages/Orders";
import { PetList } from "@/pages/Pets";
import { TaskBoard } from "@/pages/Tasks";
import { BillingCenter } from "@/pages/Billing";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/pets" element={<PetList />} />
          <Route path="/tasks" element={<TaskBoard />} />
          <Route path="/billing" element={<BillingCenter />} />
        </Route>
      </Routes>
    </Router>
  );
}

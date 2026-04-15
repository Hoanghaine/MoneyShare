"use server";

import dbConnect from "@/lib/mongoose";
import Expense from "@/models/Expense";
import Payment from "@/models/Payment";
import User from "@/models/User";

export async function getDashboardStats() {
  await dbConnect();
  
  try {
    const users = await User.find({ role: "USER" }).lean();
    const expenses = await Expense.find().lean();
    const payments = await Payment.find({ status: "PAID" }).lean();

    // Init balances map
    const balances: Record<string, number> = {};
    users.forEach(u => {
      balances[u._id.toString()] = 0;
    });

    // Process expenses
    expenses.forEach((exp: any) => {
      const payerId = exp.paidBy.toString();
      const amount = exp.amount;
      const participants = exp.splitBetween.map((id: any) => id.toString());
      const numParticipants = participants.length;
      
      if (numParticipants > 0) {
        const splitAmount = amount / numParticipants;
        
        // Add full amount to payer's net balance
        if (balances[payerId] !== undefined) {
          balances[payerId] += amount;
        }

        // Subtract individual splits from each participant
        participants.forEach((participantId: string) => {
          if (balances[participantId] !== undefined) {
             balances[participantId] -= splitAmount;
          }
        });
      }
    });

    // Process payments (settlements)
    payments.forEach((payment: any) => {
      const fromId = payment.fromUser.toString();
      const toId = payment.toUser.toString();
      const amount = payment.amount;

      // fromUser paid the debt, so their balance goes up
      if (balances[fromId] !== undefined) {
        balances[fromId] += amount;
      }
      
      // toUser received money, so their balance goes down
      if (balances[toId] !== undefined) {
        balances[toId] -= amount;
      }
    });

    const parsedUsers = JSON.parse(JSON.stringify(users));

    return {
      success: true,
      users: parsedUsers,
      balances
    };
  } catch (error: any) {
    console.error(error);
    return { success: false, balances: {}, users: [] };
  }
}

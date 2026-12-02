import { defineStore } from "pinia";
import { cashBusinessDate } from "../utils/cashSummary";
import type {
  ICashEntry,
  ICashSession,
} from "../../server/contracts/types";

type PaymentMethod = ICashEntry["paymentMethod"];

export const useCashStore = defineStore("cash", {
  state: () => ({
    session: null as ICashSession | null,
    sessions: [] as ICashSession[],
    dailyEntries: [] as ICashEntry[],
    monthlyEntries: [] as ICashEntry[],
    businessDate: "",
    loading: false,
    error: "",
  }),
  actions: {
    async load(forceRefresh = false) {
      const date = cashBusinessDate();
      if (forceRefresh) {
        invalidateApiCache([
          "/cash/current",
          "/cash/sessions",
          "/cash/daily-entries",
          "/cash/monthly-entries",
        ]);
      }
      this.loading = true;
      const [current, sessions, dailyEntries, monthlyEntries] = await Promise.all([
        useApiFetch<ICashSession | null>("/cash/current"),
        useApiFetch<ICashSession[]>("/cash/sessions"),
        useApiFetch<ICashEntry[]>("/cash/daily-entries", { query: { date } }),
        useApiFetch<ICashEntry[]>("/cash/monthly-entries", { query: { month: date.slice(0, 7) } }),
      ]);
      this.loading = false;
      if (
        current.status.value === "error" ||
        sessions.status.value === "error" ||
        dailyEntries.status.value === "error" ||
        monthlyEntries.status.value === "error"
      ) {
        this.error = "Não foi possível carregar o caixa.";
        return false;
      }
      this.session = current.data.value || null;
      this.sessions = Array.isArray(sessions.data.value) ? sessions.data.value : [];
      this.dailyEntries = Array.isArray(dailyEntries.data.value) ? dailyEntries.data.value : [];
      this.monthlyEntries = monthlyEntries.data.value || [];
      this.businessDate = date;
      this.error = "";
      return true;
    },
    async open(openingCashCents: number) {
      const { status } = await useApiFetch("/cash/open", {
        method: "POST",
        body: { openingCashCents },
      });
      if (status.value === "error") {
        this.error =
          "Não foi possível abrir o caixa. Feche o dia anterior antes de abrir um novo.";
        return false;
      }
      await this.load(true);
      return true;
    },
    async close(closingCashCents: number, closingNotes: string) {
      const { status } = await useApiFetch("/cash/close", {
        method: "POST",
        body: { closingCashCents, closingNotes },
      });
      if (status.value === "error") {
        this.error =
          "Informe uma justificativa caso haja divergência e tente novamente.";
        return false;
      }
      await this.load(true);
      return true;
    },
    async addAdjustment(input: {
      direction: "in" | "out";
      paymentMethod: PaymentMethod;
      amountCents: number;
      description: string;
      reason: string;
    }) {
      const { status } = await useApiFetch("/cash/adjustments", {
        method: "POST",
        body: input,
      });
      if (status.value === "error") {
        this.error = input.paymentMethod === "cash"
          ? "Preencha os dados e mantenha o caixa aberto para ajustar Dinheiro."
          : "Preencha todos os dados do ajuste.";
        return false;
      }
      await this.load(true);
      return true;
    },
  },
});

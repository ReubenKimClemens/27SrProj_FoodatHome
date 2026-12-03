import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import ExpiryAlert from "@/components/ExpiryAlert";
import HomeHeader from "@/components/HomeHeader";
import HomeSection from "@/components/HomeSection";
import { ItemModal, type ItemFormData } from "@/components/ItemModal";
import MonthBudgetCard from "@/components/MonthBudgetCard";
import ShoppingListCard from "@/components/ShoppingListCard";
import UpcomingItems from "@/components/UpcomingItems";
import { Colors, Typography } from "@/constants/theme";
import { parseDateString, toDateString } from "@/lib/dates";
import {
  createBudget,
  deleteInventoryItem,
  errorMessage,
  getActiveBudget,
  getExpiredItem,
  getInventoryItem,
  getShoppingLists,
  getThisMonthSpent,
  getUpcomingItems,
  getUserName,
  updateBudgetAmount,
  updateInventoryItem,
  type Budget,
  type ShoppingListSummary,
  type UpcomingItem,
} from "@/lib/foodData";
import type { InventoryItem } from "@/lib/inventory";
import { randomTip } from "@/lib/tips";


export default function HomeScreen() {
  const [userName, setUserName] = useState<string | null>(null);
  const [tip, setTip] = useState(randomTip);
  const [expiredItem, setExpiredItem] = useState<UpcomingItem | null>(null);
  const [upcomingItems, setUpcomingItems] = useState<UpcomingItem[]>([]);
  const [shoppingLists, setShoppingLists] = useState<ShoppingListSummary[]>([]);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [spent, setSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const loadHome = useCallback(() => {
    return Promise.all([
      getUserName(),
      getActiveBudget(),
      getThisMonthSpent(),
      getExpiredItem(),
      getUpcomingItems(),
      getShoppingLists(),
    ])
      .then(([name, activeBudget, monthSpent, expired, upcoming, lists]) => {
        setUserName(name);
        setBudget(activeBudget);
        setSpent(monthSpent);
        setExpiredItem(expired);
        setUpcomingItems(upcoming);
        setShoppingLists(lists);
        setError("");
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  // Reload every time Home opens, and pick a new tip
  useFocusEffect(
    useCallback(() => {
      setTip(randomTip());
      loadHome();
    }, [loadHome]),
  );

  // Coming up only has a summary of each item, so load the full item to edit it
  async function openItem(id: string) {
    setError("");
    try {
      setEditingItem(await getInventoryItem(id));
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  // Reload after saving so the item moves to its new day, or out of "Coming up"
  async function saveItem(data: ItemFormData) {
    if (!editingItem) return;
    try {
      await updateInventoryItem({
        ...editingItem,
        itemName: data.itemName,
        quantity: data.quantity,
        unit: data.unit,
        category: data.category,
        price: data.price,
        note: data.note,
        createdAt: parseDateString(data.date)?.toISOString() ?? editingItem.createdAt,
        expiresOn: data.expiresOn ?? editingItem.expiresOn,
      });
      await loadHome();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function deleteItem() {
    if (!editingItem) return;
    try {
      await deleteInventoryItem(editingItem.id);
      await loadHome();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  // Show the new amount right away, put it back if the save fails
  async function handleBudgetChange(amount: number) {
    const before = budget;
    setError("");
    try {
      if (budget) {
        setBudget({ ...budget, amount });
        await updateBudgetAmount(budget.id, amount);
      } else {
        setBudget(await createBudget(amount));
      }
    } catch (e) {
      setBudget(before);
      setError(errorMessage(e));
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <HomeHeader userName={userName} tip={tip} />

        <View style={styles.content}>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <HomeSection title="Coming up">
            {expiredItem ? (
              <ExpiryAlert itemName={expiredItem.name} onPress={() => openItem(expiredItem.id)} />
            ) : null}
            <UpcomingItems items={upcomingItems} loading={loading} onPressItem={(item) => openItem(item.id)} />
          </HomeSection>
          <HomeSection
            title="Shopping Lists"
            linkText="All lists"
            onPressLink={() => router.push("/lists")}
          >
            <ShoppingListCard
              lists={shoppingLists}
              onPressList={(list) =>
                router.push({ pathname: "/lists/[id]", params: { id: list.id, name: list.name } })
              }
              onAddList={() => router.push({ pathname: "/lists/[id]", params: { id: "new" } })}
            />
          </HomeSection>

          {/* Hidden until loaded so it doesn't flash "$0 of $0" first */}
          {loading ? null : (
            <HomeSection title="This month so far">
              <MonthBudgetCard spent={spent} budget={budget?.amount ?? 0} onBudgetChange={handleBudgetChange} />
            </HomeSection>
          )}
        </View>
      </ScrollView>

      <ItemModal
        visible={editingItem !== null}
        title="Edit Item"
        showExpiry
        initialData={
          editingItem && {
            ...editingItem,
            date: toDateString(new Date(editingItem.createdAt)),
            expiresOn: editingItem.expiresOn ?? "",
          }
        }
        onClose={() => setEditingItem(null)}
        onSubmit={saveItem}
        onDelete={deleteItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgPagePrimary,
  },
  scroll: {
    paddingBottom: 24,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 28,
  },
  error: {
    ...Typography.bodySm,
    color: Colors.textDanger,
  },
});

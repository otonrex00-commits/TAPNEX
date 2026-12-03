import React, { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, Text, TextInput, View } from "react-native";
import { getCountries, getCountryCallingCode } from "libphonenumber-js";

type Props = {
  value: string;
  country: string;
  onChange: (value: string) => void;
  onCountryChange: (country: string) => void;
  c: any;
  label?: string;
};

const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
const countries = getCountries().map((iso) => ({
  iso,
  name: displayNames.of(iso) || iso,
  callingCode: "+" + getCountryCallingCode(iso),
  flag: String.fromCodePoint(...iso.toUpperCase().split("").map((char) => 127397 + char.charCodeAt(0))),
})).sort((a, b) => a.name.localeCompare(b.name));

export default function CountryPhoneInput({ value, country, onChange, onCountryChange, c, label = "PHONE NUMBER" }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = countries.find((item) => item.iso === country) || countries.find((item) => item.iso === "NG")!;
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return countries;
    return countries.filter((item) => item.name.toLowerCase().includes(query) || item.iso.toLowerCase().includes(query) || item.callingCode.includes(query));
  }, [search]);

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: c.muted, fontSize: 9, fontWeight: "900", letterSpacing: 1.1, marginBottom: 8 }}>{label}</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={"Country code " + selected.name + " " + selected.callingCode} onPress={() => { setSearch(""); setOpen(true); }} style={{ height: 52, minWidth: 112, paddingHorizontal: 11, borderWidth: 1, borderRadius: 13, borderColor: c.line, backgroundColor: c.surface, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Text style={{ fontSize: 17 }}>{selected.flag}</Text>
          <Text style={{ color: c.text, fontSize: 12, fontWeight: "800" }}>{selected.callingCode}</Text>
          <Text style={{ color: c.muted, fontSize: 10 }}>⌄</Text>
        </Pressable>
        <TextInput value={value} onChangeText={(text) => onChange(text.replace(/[^0-9\s()-]/g, ""))} placeholder="Phone number" placeholderTextColor={c.muted} keyboardType="phone-pad" style={{ flex: 1, height: 52, borderWidth: 1, borderRadius: 13, paddingHorizontal: 14, fontSize: 13, borderColor: c.line, backgroundColor: c.surface, color: c.text }} />
      </View>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: 18 }}>
          <View style={{ paddingHorizontal: 20, paddingBottom: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: c.text, fontSize: 18, fontWeight: "900" }}>Choose a country</Text>
            <Pressable onPress={() => setOpen(false)} hitSlop={12}><Text style={{ color: c.accent, fontWeight: "800", fontSize: 13 }}>Close</Text></Pressable>
          </View>
          <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
            <TextInput value={search} onChangeText={setSearch} autoFocus placeholder="Search country or calling code" placeholderTextColor={c.muted} style={{ height: 48, borderWidth: 1, borderRadius: 13, borderColor: c.line, backgroundColor: c.surface, color: c.text, paddingHorizontal: 14, fontSize: 13 }} />
          </View>
          <FlatList data={filtered} keyExtractor={(item) => item.iso} keyboardShouldPersistTaps="handled" renderItem={({ item }) => (
            <Pressable onPress={() => { onCountryChange(item.iso); setOpen(false); }} style={{ minHeight: 54, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: c.line, gap: 12 }}>
              <Text style={{ fontSize: 20, width: 30 }}>{item.flag}</Text>
              <Text style={{ color: c.text, fontSize: 13, flex: 1 }}>{item.name}</Text>
              <Text style={{ color: c.muted, fontSize: 12, fontWeight: "700" }}>{item.callingCode}</Text>
              {item.iso === country && <Text style={{ color: c.accent, fontWeight: "900" }}>✓</Text>}
            </Pressable>
          )} ListEmptyComponent={<Text style={{ color: c.muted, textAlign: "center", padding: 24 }}>No countries found.</Text>} />
        </View>
      </Modal>
    </View>
  );
}

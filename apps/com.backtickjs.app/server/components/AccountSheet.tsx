import { cs } from "@backtickjs/core";
import { backtickURL } from "../links.js";
import { useColors } from "./look.js";
import { assistants } from "./assistants.js";
import type { Assistant } from "./assistants.js";
import { Avatar } from "./Avatar.js";
import { Menu, MenuItem } from "./Menu.js";
import { sheetStyles } from "./Sheet.js";
import { Bone, Pulse } from "./Skeleton.js";
import type { Account } from "./Avatar.js";
import Constants from "expo-constants" with { backtick: "client" };
import {
  StackActions,
  useNavigation,
} from "@react-navigation/native" with { backtick: "client" };
import {
  nativeApplicationVersion,
  nativeBuildVersion,
} from "expo-application" with { backtick: "client" };
import { setStringAsync } from "expo-clipboard" with { backtick: "client" };
import {
  impactAsync,
  ImpactFeedbackStyle,
} from "expo-haptics" with { backtick: "client" };
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native" with { backtick: "client" };

const styles = cs`$StyleSheet.create({
  account: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 24,
  },
  // The email as the account's title, without a name.
  emailTitle: { fontSize: 17, fontWeight: "600" },
})`;

// The commit app.backtickjs.com was deployed from, which drew this sheet;
// null off Vercel.
const homeCommit = process.env.VERCEL_GIT_COMMIT_SHA ?? null;

// What the phone runs, for support: copied by a long press on the avatar in
// the account sheet, never shown. Its version and build, its runtime version
// (its app version; a fingerprint before 1.1.0), its update, the modules it
// offers apps, and the home's commit.
export const copyDebugInfo = cs`(modules: Record<string, string>) => {
  const update = $Constants.manifest2;
  $impactAsync($ImpactFeedbackStyle.Light);
  void $setStringAsync(
    JSON.stringify(
      {
        version: $nativeApplicationVersion,
        build: $nativeBuildVersion,
        runtimeVersion: update?.runtimeVersion ?? null,
        update: update ? { id: update.id, createdAt: update.createdAt } : null,
        modules,
        home: { commit: $homeCommit },
      },
      null,
      2,
    ),
  );
}`;

// Who's signed in, their assistant, signing out, and deleting the account. A
// sheet's contents: the navigator draws the sheet.
export const AccountSheet = cs`(props: {
  account: Account;
  modules: Record<string, string>;
  assistant: Assistant | null;
}) => {
  const { account, modules, assistant } = props;
  const colors = $useColors();
  const navigation = $useNavigation();
  const signOut = () => {
    navigation.goBack();
    $Linking.openURL($backtickURL("sign-out"));
  };
  // The Backtick app asks first, deletes, and signs out.
  const deleteAccount = () => {
    navigation.goBack();
    $Linking.openURL($backtickURL("delete-account"));
  };
  return (
    <>
      <$View style={$styles.account}>
        <$Pressable onLongPress={() => $copyDebugInfo(modules)}>
          <$Avatar size={56} account={account} />
        </$Pressable>
        <$View style={{ flex: 1 }}>
          {account.name ? (
            <$Text
              numberOfLines={1}
              style={[$sheetStyles.sheetTitle, { color: colors.ink }]}
            >
              {account.name}
            </$Text>
          ) : null}
          <$Text
            numberOfLines={1}
            style={
              account.name
                ? [$sheetStyles.detail, { color: colors.muted }]
                : [$styles.emailTitle, { color: colors.ink }]
            }
          >
            {account.email}
          </$Text>
        </$View>
      </$View>
      {/* The assistant and signing out, then deleting on its own. */}
      <$Menu>
        <$MenuItem
          label="Assistant"
          value={
            assistant === null ? "Not connected" : $assistants[assistant].name
          }
          chevron
          // In the sheet's place, so back returns to the apps.
          onPress={() =>
            navigation.dispatch($StackActions.replace("Assistants"))
          }
        />
        <$MenuItem label="Sign out" onPress={signOut} />
      </$Menu>
      <$Menu>
        <$MenuItem label="Delete account" danger onPress={deleteAccount} />
      </$Menu>
    </>
  );
}`;

// The sheet as it loads, drawn on the phone while its contents are fetched:
// the avatar and who's signed in, then the two cards of rows, from the same
// styles and components, blank.
export const AccountSkeleton = cs`() => {
  const colors = $useColors();
  return (
    <$Pulse>
      <$View style={$styles.account}>
        <$View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.line,
          }}
        />
        <$View style={{ flex: 1 }}>
          <$Bone style={$styles.emailTitle} width={180} />
        </$View>
      </$View>
      <$Menu>
        <$MenuItem label="" />
        <$MenuItem label="" />
      </$Menu>
      <$Menu>
        <$MenuItem label="" />
      </$Menu>
    </$Pulse>
  );
}`;

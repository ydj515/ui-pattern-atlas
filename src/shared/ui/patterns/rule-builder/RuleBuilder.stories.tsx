import type { Meta, StoryObj } from "@storybook/react-vite";

import { RuleBuilder, type Rule } from "@/shared/ui/patterns/rule-builder/RuleBuilder";

interface Customer {
  readonly city: string;
  readonly recent: boolean;
}

const customers: readonly Customer[] = [
  { city: "서울", recent: true },
  { city: "서울", recent: false },
  { city: "부산", recent: true },
  { city: "서울", recent: true },
  { city: "인천", recent: false },
];

const rules: readonly Rule<Customer>[] = [
  { id: "seoul", label: "서울 거주", test: (customer) => customer.city === "서울" },
  { id: "recent", label: "최근 30일 구매", test: (customer) => customer.recent },
];

function Builder(props: { initialRuleIds?: readonly string[]; initialMode?: "all" | "any" }) {
  return (
    <div className="w-80">
      <RuleBuilder
        items={customers}
        rules={rules}
        modeLabel="조건 충족 방식"
        modeLabels={{ all: "모두 충족", any: "하나 이상 충족" }}
        joinLabels={{ all: "그리고", any: "또는" }}
        addLabel="조건 추가"
        removeLabel={(label) => `${label} 조건 삭제`}
        renderResult={(matches) => `대상 고객 ${matches.length}명`}
        {...props}
      />
    </div>
  );
}

const meta = {
  title: "Patterns/Search/Rule Builder",
  component: Builder,
} satisfies Meta<typeof Builder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const AllRules: Story = { args: { initialRuleIds: ["seoul", "recent"] } };
export const AnyRule: Story = { args: { initialRuleIds: ["seoul", "recent"], initialMode: "any" } };

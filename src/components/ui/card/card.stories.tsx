import type { Meta, StoryObj } from "@storybook/react";
import { Card, CardBody, CardFooter, CardHeader } from "./card";

const meta: Meta<typeof Card> = {
  title: "UI/Card",
  component: Card,
  args: {
    variant: "default",
    size: "md",
    bordered: true
  }
};

export default meta;

type Story = StoryObj<typeof Card>;

const CardContent = () => (
  <>
    <CardHeader>
      <h3 className="text-base font-semibold">Project Pulse</h3>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Weekly status overview and key highlights.
      </p>
    </CardHeader>
    <CardBody className="mt-3">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        The team shipped the onboarding refresh and closed 12 issues.
      </p>
    </CardBody>
    <CardFooter className="mt-4">
      <p className="text-xs text-slate-500 dark:text-slate-400">Updated 2 hours ago</p>
    </CardFooter>
  </>
);

export const Default: Story = {
  render: (args) => (
    <Card {...args} className="max-w-md">
      <CardContent />
    </Card>
  )
};

export const Variants: Story = {
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      <Card {...args} variant="default">
        <CardContent />
      </Card>
      <Card {...args} variant="muted">
        <CardContent />
      </Card>
      <Card {...args} variant="elevated">
        <CardContent />
      </Card>
    </div>
  )
};

export const Sizes: Story = {
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      <Card {...args} size="sm">
        <CardContent />
      </Card>
      <Card {...args} size="md">
        <CardContent />
      </Card>
      <Card {...args} size="lg">
        <CardContent />
      </Card>
    </div>
  )
};


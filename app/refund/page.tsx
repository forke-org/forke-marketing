/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import type { Metadata } from 'next'
import LegalPage, { Clause, List } from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Cancellation & Refund Policy',
  description:
    'Understand cancellation, subscription billing, overage, bounty refund, and payout timelines across Forke and Forke Mail.',
  alternates: { canonical: '/refund' },
}

export default function RefundPage() {
  return (
    <LegalPage
      path="/refund"
      eyebrow="Payments & compliance"
      title="Cancellation &"
      accent="Refunds"
      contact="For cancellation requests or refund disputes, email us and we'll pick it up."
      intro={
        <p>
          This policy covers payments across both <strong>Forke</strong> (task bounty escrow on forke.space) and{' '}
          <strong>Forke Mail</strong> (monthly and annual email SaaS subscriptions, overages, and Dedicated IP add-ons on
          mail.forke.space), all processed via Razorpay.
        </p>
      }
      sections={[
        {
          id: 'forke-mail-subscriptions',
          title: 'Forke Mail subscriptions & cancellations',
          body: (
            <div className="space-y-5">
              <Clause n="1.1" title="14-day Team trial">
                New Forke Mail workspaces receive a 14-day Team trial with no payment required upfront. If you do not
                upgrade before the trial ends, your workspace moves to the Hobby plan with zero charges.
              </Clause>
              <Clause n="1.2" title="Cancelling a paid plan">
                You may cancel your Indie, Team, Business, or Dedicated IP subscription at any time from{' '}
                <strong>Settings &rarr; Billing</strong>. Your paid plan and allowances remain active until the end of
                your current monthly or yearly billing cycle, after which your workspace reverts to the Hobby plan. You will
                not be charged again after cancelling.
              </Clause>
              <Clause n="1.3" title="Subscription & overage refunds">
                Subscription fees (monthly and yearly) and extra emails already sent ($0.70, or ₹70 + 18% GST in India,
                per 1,000 extra emails) are generally non-refundable once the billing period has started or emails have been
                sent. However, if you experience a duplicate charge, unauthorized transaction, or billing error, write
                to <strong>support@forke.space</strong> within 7 days and we will issue a full refund for the erroneous
                charge.
              </Clause>
              <Clause n="1.4" title="Changing plans">
                Upgrading takes effect immediately and starts a new billing period on the new plan. Time left on your
                previous plan is not prorated automatically; if you upgrade part-way through a paid period, write to{' '}
                <strong>support@forke.space</strong> within 7 days and we will review a credit for the unused time.
                Moving to a smaller plan works by cancelling and subscribing again once the current period ends.
              </Clause>
              <Clause n="1.5" title="Failed payments">
                If a renewal payment fails, Razorpay retries it automatically over the following days and we email the
                project owner. If every retry fails, the workspace moves to the Hobby plan; no data is deleted and you can
                subscribe again at any time.
              </Clause>
            </div>
          ),
        },
        {
          id: 'cancellation',
          title: 'Forke task cancellation rules',
          body: (
            <div className="space-y-5">
              <Clause n="2.1" title="Unclaimed tasks">
                A task poster may cancel a bounty at any time <em>before</em> a developer claims it. On cancellation, 100%
                of the deposited bounty is refunded to the original payment method.
              </Clause>
              <Clause n="2.2" title="Active claims">
                Once a contributor claims a task, the poster can&rsquo;t cancel it or ask for a refund until the task
                deadline passes. This protects the time and effort the developer puts into the solution.
              </Clause>
              <Clause n="2.3" title="Expired claims">
                If a developer claims a task but doesn&rsquo;t submit before the deadline, the claim ends automatically.
                The poster can then release the task back to the marketplace or ask for a full refund of the deposit.
              </Clause>
            </div>
          ),
        },
        {
          id: 'eligibility',
          title: 'Bounty refund eligibility',
          body: (
            <List
              items={[
                <>
                  <strong>Defective submissions:</strong> if a submission doesn&rsquo;t meet the requirements in the task
                  description, or contains plagiarised or copyrighted code, the poster may reject it. If the developer
                  doesn&rsquo;t fix it within the revision period, the poster can ask for a refund of the deposit.
                </>,
                <>
                  <strong>Approved submissions:</strong> once the poster approves a submission and the bounty is paid
                  out, the transaction is final. <strong>Refunds are never issued after a payout has been released.</strong>
                </>,
              ]}
            />
          ),
        },
        {
          id: 'disputes',
          title: 'Disputes & arbitration',
          body: (
            <p>
              If a task poster and contributor disagree on the quality or completion of a deliverable, either side can
              raise a dispute. Forke support reviews the code, requirements and logs. Forke&rsquo;s decision on how
              platform-held funds are allocated or refunded is final for platform operations and payouts.
            </p>
          ),
        },
        {
          id: 'timelines',
          title: 'Processing times',
          body: (
            <>
              <p>Once a refund is approved by our team or through arbitration:</p>
              <List
                items={[
                  'It is processed through our payment partner, Razorpay.',
                  'Funds go back to the original payment method (UPI, bank account or card).',
                  <>
                    It usually takes <strong>5 to 7 business days</strong>, depending on your bank.
                  </>,
                ]}
              />
            </>
          ),
        },
        {
          id: 'fees',
          title: 'Gateway fees',
          body: (
            <p>
              Fees charged by the payment gateway (Razorpay) or banking network for the original deposit and the reverse
              transfer may not be refundable. Any such fees are deducted from the refund, and the remaining balance is
              credited to you.
            </p>
          ),
        },
      ]}
    />
  )
}

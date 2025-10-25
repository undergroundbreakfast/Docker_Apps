import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Calculator } from "lucide-react";

interface FeeBreakdown {
  item: string;
  cost: number;
  quantity: number;
  total: number;
}

export default function IRBFeeCalculator() {
  const [fundingType, setFundingType] = useState<"industry" | "federal" | "multi-site">("industry");
  const [renewals, setRenewals] = useState<number>(0);
  const [siteCount, setSiteCount] = useState<number>(1);

  const calculateFees = (): FeeBreakdown[] => {
    const breakdown: FeeBreakdown[] = [];

    if (fundingType === "industry") {
      breakdown.push({
        item: "Initial full committee review",
        cost: 3930,
        quantity: 1,
        total: 3930,
      });
      
      if (renewals > 0) {
        breakdown.push({
          item: "Annual renewal review",
          cost: 2140,
          quantity: renewals,
          total: 2140 * renewals,
        });
      }
    } else if (fundingType === "federal") {
      breakdown.push({
        item: "Federally funded investigator-initiated protocol",
        cost: 0,
        quantity: 1,
        total: 0,
      });
    } else if (fundingType === "multi-site") {
      breakdown.push({
        item: "UCSF as single IRB - Per site initial review",
        cost: 1230,
        quantity: siteCount,
        total: 1230 * siteCount,
      });
      
      if (renewals > 0) {
        breakdown.push({
          item: "Annual renewal - All sites",
          cost: 2140,
          quantity: renewals,
          total: 2140 * renewals,
        });
      }
    }

    return breakdown;
  };

  const feeBreakdown = calculateFees();
  const totalFees = feeBreakdown.reduce((sum, item) => sum + item.total, 0);

  return (
    <Card data-testid="card-irb-fee-calculator">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          IRB Fee Calculator
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Estimate UCSF Human Research Protection Program (HRPP) review fees
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Funding Type Selection */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Study Funding Type</Label>
          <RadioGroup value={fundingType} onValueChange={(value) => setFundingType(value as any)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="industry" id="industry" data-testid="radio-funding-industry" />
              <Label htmlFor="industry" className="font-normal cursor-pointer">
                Industry-funded protocol
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="federal" id="federal" data-testid="radio-funding-federal" />
              <Label htmlFor="federal" className="font-normal cursor-pointer">
                Federally funded investigator-initiated
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="multi-site" id="multi-site" data-testid="radio-funding-multi-site" />
              <Label htmlFor="multi-site" className="font-normal cursor-pointer">
                Multi-site study (UCSF as single IRB)
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Multi-site configuration */}
        {fundingType === "multi-site" && (
          <div className="space-y-2">
            <Label htmlFor="site-count" className="text-sm font-medium">
              Number of Sites
            </Label>
            <Input
              id="site-count"
              type="number"
              min="1"
              value={siteCount}
              onChange={(e) => setSiteCount(parseInt(e.target.value) || 1)}
              className="w-32"
              data-testid="input-site-count"
            />
            <p className="text-xs text-muted-foreground">
              UCSF as single IRB: $1,230 per participating site for initial review
            </p>
          </div>
        )}

        {/* Renewals */}
        {fundingType !== "federal" && (
          <div className="space-y-2">
            <Label htmlFor="renewals" className="text-sm font-medium">
              Expected Annual Renewals
            </Label>
            <Input
              id="renewals"
              type="number"
              min="0"
              value={renewals}
              onChange={(e) => setRenewals(parseInt(e.target.value) || 0)}
              className="w-32"
              data-testid="input-renewals"
            />
            <p className="text-xs text-muted-foreground">
              Annual renewal review: $2,140 per year
            </p>
          </div>
        )}

        {/* Fee Breakdown */}
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 font-medium">Fee Item</th>
                <th className="text-right p-3 font-medium">Cost</th>
                <th className="text-right p-3 font-medium">Qty</th>
                <th className="text-right p-3 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {feeBreakdown.map((item, index) => (
                <tr key={index} className="border-t border-border">
                  <td className="p-3">{item.item}</td>
                  <td className="text-right p-3">${item.cost.toLocaleString()}</td>
                  <td className="text-right p-3">{item.quantity}</td>
                  <td className="text-right p-3 font-medium">${item.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-muted border-t-2 border-border">
              <tr>
                <td colSpan={3} className="p-3 font-semibold">
                  Total IRB Fees
                </td>
                <td className="text-right p-3 font-bold text-lg" data-testid="text-total-irb-fees">
                  ${totalFees.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Important Notes */}
        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
            <i className="fas fa-info-circle mr-1"></i>
            Important IRB Fee Information
          </h4>
          <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <li>• IRB fees are paid by departments through the internal recharge process</li>
            <li>• Federally funded UCSF investigator-initiated protocols incur no IRB review fees</li>
            <li>• For multi-site studies with UCSF as the single IRB, fees apply per participating site</li>
            <li>• Contact HRPP office for questions about IRB fees or billing</li>
            {fundingType === "multi-site" && (
              <li className="font-medium mt-2">
                • sIRB consultation required BEFORE submitting federal multi-site applications (since Jan 25, 2018)
              </li>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

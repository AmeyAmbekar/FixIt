
#ifndef BILLING_H
#define BILLING_H

#include <string>
using namespace std;

class Billing
{
public:
    double calculateLabourCost(string category, string problem);
    double calculateMaterialCost(string category, string problem);
    void generateBill(string requestId, string category, string problem);
};

#endif

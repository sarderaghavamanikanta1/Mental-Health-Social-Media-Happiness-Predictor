import pandas as pd
from sklearn.model_selection import train_test_split
class Dataset:
    def __init__(self, file_path, test_size=0.2, random_state=42):
        self.file_path = file_path
        self.test_size = test_size
        self.random_state = random_state
        self.data = None
        self.train_data = None
        self.test_data = None

    def load_data(self):
        """Load data from a CSV file."""
        self.data = pd.read_csv(self.file_path)

    def split_data(self):
        """Split the data into training and testing sets."""
        if self.data is None:
            raise ValueError("Data not loaded. Please call load_data() before split_data().")
        
        self.train_data, self.test_data = train_test_split(
            self.data,
            test_size=self.test_size,
            random_state=self.random_state
        )

    def get_train_data(self):
        """Return the training data."""
        if self.train_data is None:
            raise ValueError("Data not split. Please call split_data() before get_train_data().")
        return self.train_data

    def get_test_data(self):
        """Return the testing data."""
        if self.test_data is None:
            raise ValueError("Data not split. Please call split_data() before get_test_data().")
        return self.test_data   
# Example usage:
    def clean_data(self, save_path=None, drop_duplicates=True, verbose=True):
        """Clean the loaded dataset in-place.

        Steps:
        - Strip whitespace from column names and values
        - Normalize platform names (e.g. 'X (Twitter)' -> 'Twitter')
        - Convert numeric columns to numeric types
        - Fill missing numeric values with median and categorical with mode
        - Optionally drop duplicate User_ID rows
        - Save cleaned CSV if `save_path` provided
        """
        if self.data is None:
            raise ValueError("Data not loaded. Please call load_data() before clean_data().")

        df = self.data.copy()

        # Strip whitespace from column names
        df.columns = [c.strip() for c in df.columns]

        # Strip whitespace from string columns
        obj_cols = df.select_dtypes(include=[object]).columns.tolist()
        for c in obj_cols:
            df[c] = df[c].astype(str).str.strip()

        # Normalize Social_Media_Platform values
        if 'Social_Media_Platform' in df.columns:
            df['Social_Media_Platform'] = (
                df['Social_Media_Platform']
                .str.replace(r"\s*\(.*?\)", '', regex=True)  # remove parenthetical notes
                .str.replace('X', 'Twitter')  # map legacy 'X' label to 'Twitter'
                .str.strip()
            )

        # Numeric columns to coerce
        numeric_cols = [
            c for c in df.columns
            if c not in obj_cols and c != 'User_ID'
        ]
        # Also coerce columns that look numeric but are object dtype
        maybe_numeric = [c for c in obj_cols if df[c].str.replace('.', '', 1).str.replace('-', '', 1).str.isnumeric().all()]
        for c in maybe_numeric:
            try:
                df[c] = pd.to_numeric(df[c], errors='coerce')
                if c not in numeric_cols:
                    numeric_cols.append(c)
            except Exception:
                pass

        for c in numeric_cols:
            df[c] = pd.to_numeric(df[c], errors='coerce')

        # Handle duplicates
        if drop_duplicates and 'User_ID' in df.columns:
            before = len(df)
            df = df.drop_duplicates(subset=['User_ID'], keep='first')
            after = len(df)
            if verbose:
                print(f"Dropped {before-after} duplicate rows based on User_ID.")

        # Fill missing values: numeric -> median, categorical -> mode
        for c in df.columns:
            if pd.api.types.is_numeric_dtype(df[c]):
                if df[c].isna().any():
                    median = df[c].median()
                    df[c] = df[c].fillna(median)
                    if verbose:
                        print(f"Filled numeric column '{c}' NaNs with median={median}.")
            else:
                if df[c].isna().any() or (df[c] == 'nan').any():
                    mode = df.loc[df[c].notna(), c].mode()
                    fill = mode.iloc[0] if not mode.empty else ''
                    df[c] = df[c].replace('nan', pd.NA).fillna(fill)
                    if verbose:
                        print(f"Filled categorical column '{c}' NaNs with mode='{fill}'.")

        # Replace empty-string User_IDs (if any) by dropping
        if 'User_ID' in df.columns:
            df = df[df['User_ID'].notna() & (df['User_ID'].astype(str).str.strip() != '')]

        self.data = df

        if save_path:
            df.to_csv(save_path, index=False)
            if verbose:
                print(f"Saved cleaned data to: {save_path}")

        return self.data


if __name__ == '__main__':
    # Quick command-line runner: loads, cleans, and writes cleaned CSV in same folder
    src = 'Mental_Health_and_Social_Media_Balance_Dataset.csv'
    out = 'cleaned_Mental_Health_and_Social_Media_Balance_Dataset.csv'
    ds = Dataset(src)
    ds.load_data()
    ds.clean_data(save_path=out)
    print('\nCleaning complete. Summary:')
    print(f"Rows after cleaning: {len(ds.data)}")
    print(ds.data.dtypes)

